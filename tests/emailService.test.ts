// @vitest-environment node
// tests/emailService.test.ts
// Prueba el servicio del frontend con fetch simulado (caso de error del serverless).
import { describe, it, expect, vi, afterEach, beforeEach } from "vitest";

const { authMock } = vi.hoisted(() => ({
  authMock: { currentUser: null as { getIdToken: () => Promise<string> } | null },
}));
vi.mock("../src/services/firebase", () => ({ auth: authMock }));

import { sendTasksSummary } from "../src/services/emailService";
import type { Task } from "../src/types/task";

const tasks: Task[] = [
  { id: "1", userId: "u1", title: "A", description: "", completed: false, createdAt: 1 },
];

beforeEach(() => {
  authMock.currentUser = { getIdToken: async () => "token-1" };
});
afterEach(() => {
  vi.unstubAllGlobals();
});

describe("sendTasksSummary", () => {
  it("envía el token y solo título y estado de cada tarea", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, messageId: "x" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendTasksSummary(tasks);

    expect(result.ok).toBe(true);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ tasks: [{ title: "A", completed: false }] });
    expect(fetchMock.mock.calls[0][1].headers.Authorization).toBe("Bearer token-1");
  });

  it("sin sesión, no llama a la función", async () => {
    authMock.currentUser = null;
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    await expect(sendTasksSummary(tasks)).rejects.toThrow("No hay una sesión activa");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("lanza un error si la función responde 500", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ ok: false, error: "MessageRejected" }) })
    );
    await expect(sendTasksSummary(tasks)).rejects.toThrow("MessageRejected");
  });
});
