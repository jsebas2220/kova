// Sesión del panel administrativo: cookie firmada con HMAC-SHA256.
// Se ejecuta SOLO en el servidor (proxy y route handlers). Nunca importar en componentes cliente.

export const SESSION_COOKIE = "kova_admin";
export const SESSION_HOURS = 8;

const enc = new TextEncoder();

function secret() {
  const s = process.env.ADMIN_SESSION_SECRET;
  if (!s || s.length < 32) throw new Error("ADMIN_SESSION_SECRET no configurado (mínimo 32 caracteres).");
  return s;
}

async function hmac(data: string) {
  const key = await crypto.subtle.importKey("raw", enc.encode(secret()), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const sig = await crypto.subtle.sign("HMAC", key, enc.encode(data));
  return Array.from(new Uint8Array(sig)).map((b) => b.toString(16).padStart(2, "0")).join("");
}

function safeEqual(a: string, b: string) {
  if (a.length !== b.length) return false;
  let r = 0;
  for (let i = 0; i < a.length; i++) r |= a.charCodeAt(i) ^ b.charCodeAt(i);
  return r === 0;
}

export async function createSession(email: string) {
  const exp = Date.now() + SESSION_HOURS * 3600_000;
  const payload = `${encodeURIComponent(email)}.${exp}`;
  return `${payload}.${await hmac(payload)}`;
}

export async function verifySession(token: string | undefined): Promise<boolean> {
  if (!token) return false;
  const i = token.lastIndexOf(".");
  if (i < 0) return false;
  const payload = token.slice(0, i);
  const sig = token.slice(i + 1);
  const exp = Number(payload.split(".").pop());
  if (!exp || exp < Date.now()) return false;
  try {
    return safeEqual(sig, await hmac(payload));
  } catch {
    return false;
  }
}

export async function checkCredentials(email: string, password: string) {
  const E = process.env.ADMIN_EMAIL ?? "";
  const P = process.env.ADMIN_PASSWORD ?? "";
  if (!E || !P) return false;
  // Comparar los HMAC evita filtrar longitudes y tiempos
  const [a, b, c, d] = await Promise.all([hmac(email.trim().toLowerCase()), hmac(E.toLowerCase()), hmac(password), hmac(P)]);
  return safeEqual(a, b) && safeEqual(c, d);
}
