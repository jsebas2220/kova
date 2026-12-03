"use client";

import { useState } from "react";
import { X, ZoomIn } from "lucide-react";
import type { Product } from "@/lib/types";
import { ProductImage } from "./ProductImage";
import { imagesOf } from "@/lib/product-media";
import { slugify } from "@/lib/format";

/** Índice de la foto cuyo nombre de archivo contiene el color (ej. 2-blanco.webp para "Blanco"). */
function photoForColor(photos: string[], color?: string | null) {
  if (!color) return 0;
  const c = slugify(color);
  const k = photos.findIndex((src) => {
    const file = decodeURIComponent(src.split("/").pop() ?? "").replace(/\.[a-z0-9]+$/i, "");
    return `-${slugify(file)}-`.includes(`-${c}-`);
  });
  return Math.max(k, 0);
}

/** Galería con miniaturas, zoom al pasar el mouse y vista ampliada al tocar. */
export function Gallery({ product, colorHex, colorName }: { product: Product; colorHex?: string; colorName?: string | null }) {
  // Sin fotos: se muestran 3 "ángulos" genéricos para conservar la estructura.
  const photos = imagesOf(product);
  const slides = photos.length ? photos : ["", "", ""];
  // Al elegir un color, la galería se reinicia (key en ProductDetail) y abre la foto de ese color si existe.
  const [i, setI] = useState(() => photoForColor(photos, colorName));
  const [zoom, setZoom] = useState<{ x: number; y: number } | null>(null);
  const [full, setFull] = useState(false);
  const src = slides[i] || undefined;

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row">
      <div className="no-scrollbar flex gap-2 overflow-x-auto md:w-20 md:flex-col">
        {slides.map((s, k) => (
          <button
            key={k}
            onClick={() => setI(k)}
            aria-label={`Ver imagen ${k + 1}`}
            className={`relative aspect-[4/5] w-16 shrink-0 overflow-hidden rounded-md bg-kova-sand md:w-full ${k === i ? "ring-2 ring-black" : "opacity-70 hover:opacity-100"}`}
          >
            <ProductImage src={s || undefined} alt={`${product.name} vista ${k + 1}`} kind={product.kind} color={colorHex} sizes="80px" />
          </button>
        ))}
      </div>
      <div
        className="relative aspect-[4/5] w-full cursor-zoom-in overflow-hidden rounded-xl bg-kova-sand md:mx-auto md:max-h-[calc(100vh-140px)] md:w-auto md:flex-1"
        onMouseMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setZoom({ x: ((e.clientX - r.left) / r.width) * 100, y: ((e.clientY - r.top) / r.height) * 100 });
        }}
        onMouseLeave={() => setZoom(null)}
        onClick={() => setFull(true)}
      >
        <div
          className="absolute inset-0 transition-transform duration-200"
          style={zoom ? { transform: "scale(1.9)", transformOrigin: `${zoom.x}% ${zoom.y}%` } : undefined}
        >
          <ProductImage
            src={src}
            alt={`${product.name} - ${product.reference} - KOVA`}
            kind={product.kind}
            color={colorHex}
            priority
            sizes="(max-width: 768px) 100vw, 50vw"
            className={!src && i > 0 ? (i === 1 ? "-scale-x-100" : "scale-125") : ""}
          />
        </div>
        <span className="pointer-events-none absolute bottom-3 right-3 flex items-center gap-1 rounded-full bg-white/90 px-3 py-1.5 text-xs font-medium">
          <ZoomIn className="h-3.5 w-3.5" /> Ampliar
        </span>
        {product.demo && (
          <span className="pointer-events-none absolute left-3 top-3 rounded bg-white/90 px-2 py-1 text-[10px] font-bold tracking-widest text-neutral-500">
            PRODUCTO DEMO
          </span>
        )}
      </div>

      {full && (
        <div className="fixed inset-0 z-[70] flex flex-col bg-white" role="dialog" aria-modal="true" aria-label="Imagen ampliada">
          <div className="flex justify-end p-3">
            <button onClick={() => setFull(false)} aria-label="Cerrar" className="p-2"><X className="h-6 w-6" /></button>
          </div>
          <div className="relative flex-1 overflow-auto">
            <div className="relative mx-auto aspect-[4/5] w-full max-w-3xl">
              <ProductImage src={src} alt={product.name} kind={product.kind} color={colorHex} sizes="100vw" />
            </div>
          </div>
          <div className="flex justify-center gap-2 p-4">
            {slides.map((_, k) => (
              <button key={k} onClick={() => setI(k)} aria-label={`Imagen ${k + 1}`} className={`h-2 rounded-full ${k === i ? "w-6 bg-black" : "w-2 bg-neutral-300"}`} />
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
