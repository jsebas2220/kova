import Link from "next/link";

export default function NotFound() {
  return (
    <div className="flex min-h-[70vh] flex-col items-center justify-center bg-black px-6 text-center text-white">
      <p className="text-xs font-semibold uppercase tracking-[0.3em] text-kova-gold">Error 404</p>
      <h1 className="font-display mt-3 text-5xl font-extrabold uppercase sm:text-7xl">Página no encontrada</h1>
      <p className="mt-3 text-white/70">El enlace que buscas no existe o fue movido.</p>
      <Link href="/" className="btn-gold mt-8">Volver al inicio</Link>
    </div>
  );
}
