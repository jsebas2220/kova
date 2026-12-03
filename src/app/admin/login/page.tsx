"use client";

import Image from "next/image";
import { useState } from "react";
import { Lock } from "lucide-react";

export default function AdminLogin() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const r = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await r.json().catch(() => ({}));
      if (!r.ok) throw new Error(data.error || "No fue posible iniciar sesión.");
      const next = new URLSearchParams(window.location.search).get("next");
      // Solo redirecciones internas del panel
      window.location.href = next && next.startsWith("/admin") ? next : "/admin";
    } catch (err) {
      setError((err as Error).message);
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-screen place-items-center bg-black p-4">
      <form onSubmit={submit} className="w-full max-w-sm rounded-2xl bg-white p-8">
        <div className="relative mx-auto h-24 w-24 overflow-hidden rounded-xl bg-black">
          <Image src="/brand/kova-logo-crop.png" alt="KOVA" fill sizes="96px" className="object-contain" />
        </div>
        <h1 className="font-display mt-5 text-center text-2xl font-bold uppercase">Panel administrativo</h1>
        <p className="mb-6 flex items-center justify-center gap-1 text-xs text-neutral-500"><Lock className="h-3 w-3" /> Acceso restringido</p>
        <label className="label" htmlFor="email">Correo</label>
        <input id="email" type="email" autoComplete="username" required className="input mb-4" value={email} onChange={(e) => setEmail(e.target.value)} />
        <label className="label" htmlFor="pw">Contraseña</label>
        <input id="pw" type="password" autoComplete="current-password" required className="input" value={password} onChange={(e) => setPassword(e.target.value)} />
        {error && <p role="alert" className="mt-3 text-sm text-red-600">{error}</p>}
        <button className="btn-primary mt-6 w-full" disabled={loading}>{loading ? "Ingresando…" : "Ingresar"}</button>
      </form>
    </div>
  );
}
