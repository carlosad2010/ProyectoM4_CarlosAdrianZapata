// @vitest-environment node
// tests/sendEmail.test.ts
// Prueba la Vercel Function sin llamar a AWS: el SDK de SES está simulado (mock).
import { describe, it, expect, vi, beforeEach } from "vitest";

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
  beforeEach(() => {
    sendMock.mockReset();
    process.env.AWS_REGION = "us-east-1";
    process.env.SES_FROM_EMAIL = "remitente@example.com";
  });

  it("rechaza métodos distintos de POST con 405", async () => {
    const res = mockRes();
    await handler({ method: "GET" } as any, res);
    expect(res.statusCode).toBe(405);
  });

  it("rechaza un body inválido con 400", async () => {
    const res = mockRes();
    await handler({ method: "POST", body: { to: "no-es-correo", tasks: [] } } as any, res);
    expect(res.statusCode).toBe(400);
    expect(sendMock).not.toHaveBeenCalled();
  });

  it("envía el correo y devuelve el messageId", async () => {
    sendMock.mockResolvedValue({ MessageId: "abc-123" });
    const res = mockRes();
    await handler(
      { method: "POST", body: { to: "a@b.co", tasks: [{ title: "A", completed: true }] } } as any,
      res
    );
    expect(res.statusCode).toBe(200);
    expect(res.body).toEqual({ ok: true, messageId: "abc-123" });
  });

  it("devuelve 500 si SES falla, sin exponer detalles", async () => {
    sendMock.mockRejectedValue(Object.assign(new Error("Email address is not verified"), { name: "MessageRejected" }));
    vi.spyOn(console, "error").mockImplementation(() => {});
    const res = mockRes();
    await handler({ method: "POST", body: { to: "a@b.co", tasks: [] } } as any, res);
    expect(res.statusCode).toBe(500);
    expect(res.body).toEqual({ ok: false, error: "MessageRejected" });
  });
});
