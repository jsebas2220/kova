"use client";

import Link from "next/link";
import { useRef } from "react";
import { ArrowRight, ChevronLeft, ChevronRight, Headphones, MessageCircle, ShieldCheck, Truck, Wallet } from "lucide-react";
import { Instagram } from "../layout/InstagramIcon";
import type { Banner, Category, Product } from "@/lib/types";
import { categoryPath } from "@/lib/catalog";
import { ProductCard } from "../product/ProductCard";
import { ProductImage } from "../product/ProductImage";
import { BannerMedia } from "./Hero";

export function SectionTitle({ title, href, eyebrow }: { title: string; href?: string; eyebrow?: string }) {
  return (
    <div className="mb-6 flex items-end justify-between gap-4">
      <div>
        {eyebrow && <p className="mb-1 text-xs font-semibold uppercase tracking-[0.25em] text-kova-gold-dark">{eyebrow}</p>}
        <h2 className="font-display text-3xl font-bold uppercase sm:text-4xl">{title}</h2>
      </div>
      {href && (
        <Link href={href} className="flex shrink-0 items-center gap-1 text-sm font-semibold underline-offset-4 hover:underline">
          Ver todo <ArrowRight className="h-4 w-4" />
        </Link>
      )}
    </div>
  );
}

export function CategoryCards({ categories, all }: { categories: Category[]; all: Category[] }) {
  return (
    <section className="container-k py-14">
      <SectionTitle title="Compra por categoría" eyebrow="Explora" />
      <div className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:px-0 md:grid-cols-5">
        {categories.map((c) => (
          <Link
            key={c.id}
            href={categoryPath(all, c)}
            className="group relative aspect-[3/4] w-40 shrink-0 snap-start overflow-hidden rounded-xl bg-kova-sand sm:w-auto"
          >
            <ProductImage src={c.image} alt={`Categoría ${c.name} KOVA`} kind={c.kind ?? "accesorio"} color="#1a1a1a" className="transition duration-500 group-hover:scale-105" />
            <span className="absolute inset-0 bg-gradient-to-t from-black/70 via-black/0 to-transparent" />
            <span className="absolute inset-x-0 bottom-0 flex items-center justify-between p-4 text-white">
              <span className="font-display text-xl font-bold uppercase">{c.name}</span>
              <ArrowRight className="h-4 w-4 transition group-hover:translate-x-1" />
            </span>
          </Link>
        ))}
      </div>
    </section>
  );
}

export function ProductGrid({ products, title, href, eyebrow }: { products: Product[]; title: string; href?: string; eyebrow?: string }) {
  if (!products.length) return null;
  return (
    <section className="container-k py-12">
      <SectionTitle title={title} href={href} eyebrow={eyebrow} />
      <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
        {products.map((p, i) => (
          <ProductCard key={p.id} product={p} priority={i < 4} />
        ))}
      </div>
    </section>
  );
}

export function ProductRail({ products, title, href, eyebrow }: { products: Product[]; title: string; href?: string; eyebrow?: string }) {
  const ref = useRef<HTMLDivElement>(null);
  if (!products.length) return null;
  const scroll = (d: number) => ref.current?.scrollBy({ left: d * ref.current.clientWidth * 0.8, behavior: "smooth" });
  return (
    <section className="container-k py-10">
      <div className="flex items-end justify-between">
        <div className="flex-1"><SectionTitle title={title} href={href} eyebrow={eyebrow} /></div>
        <div className="mb-6 ml-4 hidden gap-2 md:flex">
          <button onClick={() => scroll(-1)} aria-label="Anterior" className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200"><ChevronLeft className="h-5 w-5" /></button>
          <button onClick={() => scroll(1)} aria-label="Siguiente" className="grid h-10 w-10 place-items-center rounded-full bg-neutral-100 hover:bg-neutral-200"><ChevronRight className="h-5 w-5" /></button>
        </div>
      </div>
      <div ref={ref} className="no-scrollbar -mx-4 flex snap-x gap-3 overflow-x-auto px-4 sm:-mx-6 sm:gap-5 sm:px-6 lg:mx-0 lg:px-0">
        {products.map((p) => (
          <div key={p.id} className="w-[46%] shrink-0 snap-start sm:w-[31%] lg:w-[23.5%]">
            <ProductCard product={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

export function PromoBanner({ banner, index, tall }: { banner: Banner; index: number; tall?: boolean }) {
  return (
    <Link
      href={banner.primaryHref || "/tienda"}
      className={`group relative block overflow-hidden rounded-2xl text-white ${tall ? "h-[420px] sm:h-[520px]" : "h-[360px] sm:h-[440px]"}`}
    >
      <BannerMedia banner={banner} index={index + 1} />
      <div className="relative flex h-full flex-col justify-end p-6 sm:p-10">
        <h3 className="font-display max-w-xl text-4xl font-extrabold uppercase leading-[0.95] sm:text-5xl lg:text-6xl">{banner.title}</h3>
        {banner.subtitle && <p className="mt-3 text-white/80">{banner.subtitle}</p>}
        {banner.primaryLabel && (
          <span className="btn-light mt-6 w-fit group-hover:bg-kova-gold">{banner.primaryLabel}</span>
        )}
      </div>
    </Link>
  );
}

export function Benefits() {
  const items = [
    { icon: ShieldCheck, t: "Compra fácil", d: "Elige, confirma y listo. Sin registros obligatorios." },
    { icon: Wallet, t: "Paga contraentrega", d: "Pagas al transportador cuando recibes tu pedido." },
    { icon: Truck, t: "Envíos nacionales", d: "Llegamos a toda Colombia según cobertura." },
    { icon: Headphones, t: "Atención personalizada", d: "Te acompañamos antes y después de tu compra." },
    { icon: MessageCircle, t: "Asesoría por WhatsApp", d: "Resolvemos tus dudas de tallas, colores y disponibilidad." },
  ];
  return (
    <section className="bg-kova-sand">
      <div className="container-k grid grid-cols-2 gap-6 py-12 md:grid-cols-5">
        {items.map(({ icon: Icon, t, d }) => (
          <div key={t} className="flex flex-col items-center text-center last:col-span-2 md:last:col-span-1">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-black text-kova-gold"><Icon className="h-6 w-6" /></span>
            <p className="mt-3 text-sm font-bold uppercase tracking-wide">{t}</p>
            <p className="mt-1 text-xs text-neutral-600">{d}</p>
          </div>
        ))}
      </div>
    </section>
  );
}

export function InstagramSection({ images, url, user }: { images: string[]; url: string; user: string }) {
  const tiles = images.length ? images.slice(0, 6) : Array.from({ length: 6 }, () => "");
  const kinds = ["tenis", "sudadera", "gorra", "rinonera", "camiseta", "mochila"] as const;
  return (
    <section className="container-k py-16">
      <div className="mb-8 text-center">
        <p className="text-xs font-semibold uppercase tracking-[0.3em] text-kova-gold-dark">{user}</p>
        <h2 className="font-display mt-2 text-4xl font-extrabold uppercase sm:text-5xl">KOVA en tu día a día</h2>
        <p className="mx-auto mt-3 max-w-md text-neutral-600">Inspírate, descubre nuevas combinaciones y encuentra tu próximo estilo.</p>
      </div>
      <div className="grid grid-cols-3 gap-2 sm:gap-3 lg:grid-cols-6">
        {tiles.map((src, i) => (
          <a key={i} href={url} target="_blank" rel="noopener noreferrer" className="group relative aspect-square overflow-hidden rounded-lg bg-kova-sand" aria-label={`Ver publicación en Instagram ${user}`}>
            <ProductImage src={src || undefined} alt={`KOVA en Instagram ${i + 1}`} kind={kinds[i % kinds.length]} color={i % 2 ? "#cdaa73" : "#111"} />
            <span className="absolute inset-0 grid place-items-center bg-black/0 text-white opacity-0 transition group-hover:bg-black/40 group-hover:opacity-100">
              <Instagram className="h-7 w-7" />
            </span>
          </a>
        ))}
      </div>
      <div className="mt-8 text-center">
        <a href={url} target="_blank" rel="noopener noreferrer" className="btn-primary">
          <Instagram className="h-4 w-4" /> Seguir en Instagram
        </a>
      </div>
    </section>
  );
}

export function CodBanner() {
  return (
    <section className="bg-black text-white">
      <div className="container-k flex flex-col items-center justify-between gap-6 py-10 text-center md:flex-row md:text-left">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.3em] text-kova-gold">Pago 100% contraentrega</p>
          <p className="font-display mt-2 text-3xl font-extrabold uppercase sm:text-4xl">Compra ahora y paga cuando recibas</p>
        </div>
        <Link href="/tienda" className="btn-gold shrink-0">Comprar ahora</Link>
      </div>
    </section>
  );
}
