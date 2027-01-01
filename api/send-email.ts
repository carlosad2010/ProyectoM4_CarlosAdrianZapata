// api/send-email.ts
// Vercel Function: recibe las tareas del usuario y envía un resumen con AWS SES.
// El destinatario sale del token de sesión, nunca del body: nadie puede enviar a correos ajenos.
// Las credenciales de AWS solo existen aquí (servidor). Nunca llevan prefijo VITE_.
import type { VercelRequest, VercelResponse } from "@vercel/node";
import { SESClient, SendEmailCommand } from "@aws-sdk/client-ses";
import { getEmailFromToken } from "./_verifyUser.js";

interface TaskSummaryItem {
  title: string;
  completed: boolean;
}

interface SendEmailBody {
  tasks: TaskSummaryItem[];
}

const ses = new SESClient({
  region: process.env.AWS_REGION,
  credentials: {
    accessKeyId: process.env.AWS_ACCESS_KEY_ID ?? "",
    secretAccessKey: process.env.AWS_SECRET_ACCESS_KEY ?? "",
  },
});

const MAX_TASKS = 200;

function isValidBody(body: unknown): body is SendEmailBody {
  if (typeof body !== "object" || body === null) return false;
  const b = body as Record<string, unknown>;
  if (!Array.isArray(b.tasks) || b.tasks.length > MAX_TASKS) return false;
  return b.tasks.every(
    (t) =>
      typeof t === "object" &&
      t !== null &&
      typeof (t as TaskSummaryItem).title === "string" &&
      typeof (t as TaskSummaryItem).completed === "boolean"
  );
}

export function buildSummary(tasks: TaskSummaryItem[]): string {
  const done = tasks.filter((t) => t.completed);
  const pending = tasks.filter((t) => !t.completed);
  const list = (items: TaskSummaryItem[]) =>
    items.length ? items.map((t) => `- ${t.title.slice(0, 200)}`).join("\n") : "(ninguna)";
  return [
    `Total de tareas: ${tasks.length}`,
    `Completadas: ${done.length}`,
    `Pendientes: ${pending.length}`,
    "",
    "Pendientes:",
    list(pending),
    "",
    "Completadas:",
    list(done),
  ].join("\n");
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method !== "POST") {
    res.setHeader("Allow", "POST");
    return res.status(405).json({ ok: false, error: "Method Not Allowed" });
  }

  let to: string | null;
  try {
    to = await getEmailFromToken(req.headers.authorization);
  } catch (err: unknown) {
    console.error("Error al verificar la sesión:", err instanceof Error ? err.message : err);
    return res.status(500).json({ ok: false, error: "No se pudo verificar la sesión" });
  }
  if (!to) {
    return res.status(401).json({ ok: false, error: "Sesión inválida o vencida" });
  }

  if (!isValidBody(req.body)) {
    return res.status(400).json({ ok: false, error: "Body inválido: se espera { tasks[] }" });
  }

  const from = process.env.SES_FROM_EMAIL;
  if (!from || !process.env.AWS_REGION) {
    console.error("Faltan variables de entorno de SES");
    return res.status(500).json({ ok: false, error: "Servidor mal configurado" });
  }

  const { tasks } = req.body;

  try {
    const result = await ses.send(
      new SendEmailCommand({
        Source: from,
        Destination: { ToAddresses: [to] },
        Message: {
          Subject: { Data: "Resumen de tus tareas", Charset: "UTF-8" },
          Body: { Text: { Data: buildSummary(tasks), Charset: "UTF-8" } },
        },
      })
    );
    return res.status(200).json({ ok: true, messageId: result.MessageId });
  } catch (err: unknown) {
    const e = err as { name?: string; message?: string };
    // Se registra el error sin secretos; al cliente solo va el nombre del error.
    console.error("SES send error:", e?.name, e?.message);
    return res.status(500).json({ ok: false, error: e?.name ?? "UnknownError" });
  }
}
