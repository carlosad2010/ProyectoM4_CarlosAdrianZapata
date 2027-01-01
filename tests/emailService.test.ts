// @vitest-environment node
// tests/emailService.test.ts
// Prueba el servicio del frontend con fetch simulado (caso de error del serverless).
import { describe, it, expect, vi, afterEach } from "vitest";
import { sendTasksSummary } from "../src/services/emailService";
import type { Task } from "../src/types/task";

const tasks: Task[] = [
  { id: "1", userId: "u1", title: "A", description: "", completed: false, createdAt: 1 },
];

afterEach(() => vi.unstubAllGlobals());

describe("sendTasksSummary", () => {
  it("envía solo título y estado de cada tarea", async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => ({ ok: true, messageId: "x" }),
    });
    vi.stubGlobal("fetch", fetchMock);

    const result = await sendTasksSummary("a@b.co", tasks);

    expect(result.ok).toBe(true);
    const body = JSON.parse(fetchMock.mock.calls[0][1].body);
    expect(body).toEqual({ to: "a@b.co", tasks: [{ title: "A", completed: false }] });
  });

  it("lanza un error si la función responde 500", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue({ ok: false, status: 500, json: async () => ({ ok: false, error: "MessageRejected" }) })
    );
    await expect(sendTasksSummary("a@b.co", tasks)).rejects.toThrow("MessageRejected");
  });
});
