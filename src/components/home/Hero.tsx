"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { Banner } from "@/lib/types";

/** Arte de reemplazo mientras no se cargue la fotografía de campaña. */
export function CampaignArt({ variant = 0 }: { variant?: number }) {
  return (
    <div className="absolute inset-0 overflow-hidden bg-black">
      <div
        className="absolute inset-0"
        style={{
          background:
            variant % 2 === 0
              ? "radial-gradient(ellipse at 75% 40%, rgba(205,170,115,.35), transparent 55%), radial-gradient(ellipse at 10% 90%, rgba(255,255,255,.08), transparent 50%)"
              : "radial-gradient(ellipse at 30% 30%, rgba(205,170,115,.28), transparent 55%), radial-gradient(ellipse at 90% 80%, rgba(255,255,255,.08), transparent 45%)",
        }}
      />
      <svg viewBox="0 0 400 400" className={`absolute hidden h-[110%] opacity-90 sm:block ${variant % 2 === 0 ? "-right-[5%] top-[5%]" : "-left-[5%] top-[10%] -scale-x-100"}`} aria-hidden="true">
        <path
          d="M62 318 Q66 262 104 246 L168 220 Q190 210 206 226 L244 258 Q286 272 326 282 Q350 290 350 314 L350 322 L62 322 Z"
          fill="none"
          stroke="#cdaa73"
          strokeWidth="1.5"
        />
        <path d="M58 318 L354 318 Q356 344 334 346 L80 346 Q58 344 58 318 Z" fill="none" stroke="#fff" strokeOpacity=".5" strokeWidth="1.5" />
        <path d="M30 360 L380 250" stroke="#cdaa73" strokeOpacity=".5" strokeWidth="1" />
      </svg>
      <span className="absolute bottom-4 right-4 rounded bg-white/10 px-2 py-1 text-[10px] tracking-[0.2em] text-white/50">
        ESPACIO PARA FOTOGRAFÍA DE CAMPAÑA
      </span>
    </div>
  );
}

export function BannerMedia({ banner, index, priority }: { banner: Banner; index: number; priority?: boolean }) {
  if (!banner.imageDesktop && !banner.imageMobile) return <CampaignArt variant={index} />;
  const desk = banner.imageDesktop || banner.imageMobile!;
  const mob = banner.imageMobile || banner.imageDesktop!;
  return (
    <picture className="absolute inset-0">
      <source media="(max-width: 767px)" srcSet={mob} />
      <img src={desk} alt={banner.title} className="h-full w-full object-cover" loading={priority ? "eager" : "lazy"} />
      <span className="absolute inset-0 bg-gradient-to-r from-black/70 via-black/30 to-transparent" />
    </picture>
  );
}

export function Hero({ banners }: { banners: Banner[] }) {
  const [i, setI] = useState(0);
  const n = banners.length;
  useEffect(() => {
    if (n < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % n), 7000);
    return () => clearInterval(t);
  }, [n]);
  if (!n) return null;
  const b = banners[i % n];
  return (
    <section className="relative h-[78vh] min-h-[520px] max-h-[860px] overflow-hidden text-white" aria-roledescription="carrusel" aria-label="Campañas KOVA">
      <BannerMedia key={b.id} banner={b} index={i} priority />
      <div className="container-k relative flex h-full flex-col justify-end pb-16 sm:justify-center sm:pb-0">
        <div key={b.id + "-t"} className="max-w-2xl animate-[fadeIn_.6s_ease]">
          <p className="mb-4 text-xs font-semibold uppercase tracking-[0.35em] text-kova-gold">KOVA · @kova.360</p>
          <h1 className="font-display text-5xl font-extrabold uppercase leading-[0.9] sm:text-7xl lg:text-8xl">{b.title}</h1>
          <p className="mt-5 max-w-lg text-base text-white/80 sm:text-lg">{b.subtitle}</p>
          <div className="mt-8 flex flex-wrap gap-3">
            {b.primaryLabel && b.primaryHref && (
              <Link href={b.primaryHref} className="btn-light">{b.primaryLabel}</Link>
            )}
            {b.secondaryLabel && b.secondaryHref && (
              <Link href={b.secondaryHref} className="btn-ghost-light">{b.secondaryLabel}</Link>
            )}
          </div>
        </div>
      </div>
      {n > 1 && (
        <div className="absolute bottom-6 right-4 flex items-center gap-3 sm:right-10">
          <button onClick={() => setI((i - 1 + n) % n)} aria-label="Anterior" className="grid h-10 w-10 place-items-center rounded-full border border-white/40 hover:bg-white hover:text-black">
            <ChevronLeft className="h-5 w-5" />
          </button>
          <div className="flex gap-1.5">
            {banners.map((x, k) => (
              <button key={x.id} onClick={() => setI(k)} aria-label={`Ir a campaña ${k + 1}`} className={`h-1 rounded-full transition-all ${k === i % n ? "w-8 bg-kova-gold" : "w-4 bg-white/40"}`} />
            ))}
          </div>
          <button onClick={() => setI((i + 1) % n)} aria-label="Siguiente" className="grid h-10 w-10 place-items-center rounded-full border border-white/40 hover:bg-white hover:text-black">
            <ChevronRight className="h-5 w-5" />
          </button>
        </div>
      )}
    </section>
  );
}
