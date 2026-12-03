"use client";

import { useEffect, useState } from "react";

/** Muestra un aviso si el navegador no pudo guardar los cambios (cuota llena). */
export function StorageAlert() {
  const [msg, setMsg] = useState<string | null>(null);
  useEffect(() => {
    const h = (e: Event) => setMsg((e as CustomEvent<string>).detail);
    window.addEventListener("kova:storage-error", h);
    return () => window.removeEventListener("kova:storage-error", h);
  }, []);
  if (!msg) return null;
  return (
    <div role="alert" className="fixed inset-x-4 bottom-24 z-[70] mx-auto max-w-lg rounded-lg bg-red-600 p-4 text-sm text-white shadow-xl">
      {msg}
      <button className="ml-3 font-semibold underline" onClick={() => setMsg(null)}>Cerrar</button>
    </div>
  );
}
