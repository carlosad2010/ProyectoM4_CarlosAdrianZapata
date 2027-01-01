// src/services/emailService.ts
// El frontend llama a la Vercel Function, nunca a AWS directamente.
// Envía el token de sesión; el servidor obtiene de ahí el correo del destinatario.
import { auth } from "./firebase";
import type { Task } from "../types/task";

export interface SendSummaryResult {
  ok: boolean;
  messageId?: string;
  error?: string;
}

export async function sendTasksSummary(tasks: Task[]): Promise<SendSummaryResult> {
  const idToken = await auth.currentUser?.getIdToken(); // Firebase lo renueva si está por vencer
  if (!idToken) throw new Error("No hay una sesión activa");

  const response = await fetch("/api/send-email", {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${idToken}` },
    body: JSON.stringify({
      tasks: tasks.map((t) => ({ title: t.title, completed: t.completed })),
    }),
  });

  const data = (await response.json().catch(() => ({}))) as SendSummaryResult;
  if (!response.ok || !data.ok) {
    throw new Error(data.error ?? `Error ${response.status} al enviar el correo`);
  }
  return data;
}
