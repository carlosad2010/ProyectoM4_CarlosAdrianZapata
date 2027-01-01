// src/services/emailService.ts
// El frontend llama a la Vercel Function, nunca a AWS directamente.
import type { Task } from "../types/task";

export interface SendSummaryResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export async function sendTasksSummary(to: string, tasks: Task[]): Promise<SendSummaryResult> {
  const response = await fetch("/api/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      to,
      tasks: tasks.map((t) => ({ title: t.title, completed: t.completed })),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as SendSummaryResult;
  if (!response.ok || !data.ok) {
    throw new Error(data.error ?? `Error ${response.status} al enviar el correo`);
  }
  return data;
}
