// @vitest-environment node
// tests/sendEmail.test.ts
// Prueba la Vercel Function sin llamar a AWS: el SDK de SES está simulado (mock).
import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";

const { sendMock } = vi.hoisted(() => ({ sendMock: vi.fn() }));
vi.mock("@aws-sdk/client-ses", () => ({
  SESClient: class {
    send = sendMock;
  },
  SendEmailCommand: class {
    constructor(public input: unknown) {}
  },
}));

import handler, { buildSummary } from "../api/send-email";

function mockRes() {
  const res: any = { statusCode: 0, body: undefined, headers: {} };
  res.status = (code: number) => ((res.statusCode = code), res);
  res.json = (body: unknown) => ((res.body = body), res);
  res.setHeader = (k: string, v: string) => (res.headers[k] = v);
  return res;
}

describe("buildSummary", () => {
  it("cuenta completadas y pendientes", () => {
    const text = buildSummary([
      { title: "Comprar café", completed: false },
      { title: "Leer", completed: true },
    ]);
    expect(text).toContain("Completadas: 1");
    expect(text).toContain("Pendientes: 1");
    expect(text).toContain("- Comprar café");
  });

  it("maneja una lista vacía", () => {
    expect(buildSummary([])).toContain("Total de tareas: 0");
  });
});

describe("POST /api/send-email", () => {
  const fetchMock = vi.fn(); // simula la respuesta de Firebase al verificar el token
  const firebaseReplies = (status: number, body: unknown) =>
    fetchMock.mockResolvedValue({ ok: status === 200, status, json: async () => body });

  async function post(body: unknown, headers: Record<string, string> = { authorization: "Bearer token-1" }) {
    const res = mockRes();
    await handler({ method: "POST", headers, body } as any, res);
    return res;
  }

  beforeEach(() => {
    sendMock.mockReset();
    fetchMock.mockReset();
    firebaseReplies(200, { users: [{ email: "ana@example.com" }] });
    vi.stubGlobal("fetch", fetchMock);
    vi.spyOn(console, "error").mockImplementation(() => {});
    vi.stubEnv("AWS_REGION", "us-east-1");
    vi.stubEnv("SES_FROM_EMAIL", "remitente@example.com");
    vi.stubEnv("VITE_FIREBASE_API_KEY", "clave-de-prueba");
  });
  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.restoreAllMocks();
  });

  it("rechaza métodos distintos de POST con 405", async () => {
    const res = mockRes();
    await handler({ method: "GET", headers: {} } as any, res);
    expect(res.statusCode).toBe(405);
  });

  it("rechaza con 401 si no hay token, sin consultar a Firebase", async () => {
    const res = await post({ tasks: [] }, {});
    expect(res.statusCode).toBe(401);
    expect(fetchMock).not.toHaveBeenCalled();
    expect(sendMock).not.toHaveBeenCalled();
  });

  it.each(["INVALID_ID_TOKEN", "TOKEN_EXPIRED"])("rechaza con 401 si Firebase responde %s", async (message) => {
    firebaseReplies(400, { error: { message } });
    const res = await post({ tasks: [] });
    expect(res.statusCode).toBe(401);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("devuelve 500 si no se puede consultar a Firebase", async () => {
    fetchMock.mockRejectedValue(new Error("sin red"));
    const res = await post({ tasks: [] });
    expect(res.statusCode).toBe(500);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("rechaza un body inválido con 400", async () => {
    const res = await post({ tasks: [{ title: 1 }] });
    expect(res.statusCode).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("envía al correo del token e ignora un \"to\" en el body", async () => {
    sendMock.mockResolvedValue({ MessageId: "abc-123" });
    const res = await post({ to: "victima@example.com", tasks: [{ title: "A", completed: true }] });
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true, messageId: "abc-123" });
    expect(sendMock.mock.calls[0][0].input.Destination.ToAddresses).toEqual(["ana@example.com"]);
  });

  it("devuelve 500 si SES falla, sin exponer detalles", async () => {
    sendMock.mockRejectedValue(Object.assign(new Error("Email address is not verified"), { name: "MessageRejected" }));
    const res = await post({ tasks: [] });
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ ok: false, error: "MessageRejected" });
  });
});
