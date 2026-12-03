import { NextResponse } from "next/server";
import { checkCredentials, createSession, SESSION_COOKIE, SESSION_HOURS } from "@/lib/server/session";

// Límite básico de intentos por IP (en memoria; en producción usar un servicio persistente).
const attempts = new Map<string, { n: number; until: number }>();

export async function POST(request: Request) {
  const ip = request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
  const now = Date.now();
  const a = attempts.get(ip);
  if (a && a.n >= 5 && a.until > now) {
    return NextResponse.json({ error: "Demasiados intentos. Espera 15 minutos." }, { status: 429 });
  }

  if (!process.env.ADMIN_EMAIL || !process.env.ADMIN_PASSWORD || !process.env.ADMIN_SESSION_SECRET) {
    return NextResponse.json(
      { error: "El acceso administrativo no está configurado. Define ADMIN_EMAIL, ADMIN_PASSWORD y ADMIN_SESSION_SECRET." },
      { status: 503 }
    );
  }

  let body: { email?: string; password?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Solicitud inválida." }, { status: 400 });
  }
  const ok = await checkCredentials(String(body.email ?? ""), String(body.password ?? ""));
  if (!ok) {
    const cur = a && a.until > now ? a : { n: 0, until: now + 15 * 60_000 };
    attempts.set(ip, { n: cur.n + 1, until: cur.until });
    return NextResponse.json({ error: "Correo o contraseña incorrectos." }, { status: 401 });
  }
  attempts.delete(ip);
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, await createSession(String(body.email)), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: SESSION_HOURS * 3600,
  });
  return res;
}
