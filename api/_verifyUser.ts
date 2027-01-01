// Averigua quién hace la petición a partir de su token de sesión de Firebase.
// El prefijo "_" evita que Vercel publique este archivo como un endpoint.
// Firebase valida firma y caducidad; la API key determina a qué proyecto debe pertenecer el token.
const LOOKUP_URL = "https://identitytoolkit.googleapis.com/v1/accounts:lookup";

// Devuelve el correo del usuario, o null si el token falta o no es válido.
// Lanza un error si no se pudo comprobar (sin configuración o Firebase no responde).
export async function getEmailFromToken(authorization: string | undefined): Promise<string | null> {
  const idToken = authorization?.match(/^Bearer (\S+)$/)?.[1];
  if (!idToken) return null;

  const apiKey = process.env.VITE_FIREBASE_API_KEY;
  if (!apiKey) throw new Error("Falta VITE_FIREBASE_API_KEY");

  const response = await fetch(`${LOOKUP_URL}?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
  });
  const data = (await response.json().catch(() => ({}))) as {
    users?: { email?: string }[];
    error?: { message?: string };
  };

  if (response.ok) return data.users?.[0]?.email ?? null;
  if (/^(INVALID_ID_TOKEN|TOKEN_EXPIRED|USER_NOT_FOUND|USER_DISABLED)/.test(data.error?.message ?? "")) return null;
  throw new Error(`Firebase respondió ${response.status}`);
}
