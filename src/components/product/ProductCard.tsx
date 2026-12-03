"use client";

import Link from "next/link";
import { useState } from "react";
import { Heart, Plus, X } from "lucide-react";
import type { Product } from "@/lib/types";
import { discountPercent, formatCOP, totalStock } from "@/lib/format";
import { requiresSize } from "@/lib/catalog";
import { useCart, useFavorites } from "@/lib/store/cart";
import { ProductImage } from "./ProductImage";
import { VariantPicker } from "./VariantPicker";
import { brandOf, imagesOf } from "@/lib/product-media";

const TAG_LABEL = { nuevo: "NUEVO", oferta: "OFERTA", "mas-vendido": "MÁS VENDIDO" } as const;

export function ProductCard({ product, priority }: { product: Product; priority?: boolean }) {
  const fav = useFavorites((s) => s.ids.includes(product.id));
  const toggleFav = useFavorites((s) => s.toggle);
  const add = useCart((s) => s.add);
  const [quick, setQuick] = useState(false);
  const [color, setColor] = useState<string | null>(
    product.colors.length === 1 ? product.colors[0].name : null
  );
  const [size, setSize] = useState<string | null>(requiresSize(product) ? null : product.sizes[0]);
  const [tried, setTried] = useState(false);

  const off = discountPercent(product);
  const soldOut = totalStock(product) === 0;
  const href = `/producto/${product.slug}`;
  const shownColor = product.colors.find((c) => c.name === color) ?? product.colors[0];

  const variant = product.variants.find((v) => v.color === color && v.size === size);

  const onAdd = () => {
    setTried(true);
    if (!color || !size || !variant || variant.stock < 1) return;
    add({ productId: product.id, variantId: variant.id, quantity: 1 }, variant.stock);
    setQuick(false);
    setTried(false);
  };

  return (
    <article className="group relative flex flex-col">
      <div className="relative aspect-[4/5] overflow-hidden rounded-lg bg-kova-sand">
        <Link href={href} aria-label={product.name} className="absolute inset-0">
          <ProductImage
            src={imagesOf(product)[0]}
            alt={`${product.name} - KOVA`}
            kind={product.kind}
            color={shownColor?.hex}
            priority={priority}
            className="transition duration-500 group-hover:scale-[1.03]"
          />
        </Link>

        <div className="pointer-events-none absolute left-2 top-2 flex flex-col items-start gap-1">
          {soldOut && <span className="rounded bg-neutral-800 px-2 py-0.5 text-[10px] font-bold text-white">AGOTADO</span>}
          {product.tags.map((t) => (
            <span
              key={t}
              className={`rounded px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                t === "oferta" ? "bg-red-600 text-white" : t === "nuevo" ? "bg-white text-black" : "bg-kova-gold text-black"
              }`}
            >
              {TAG_LABEL[t]}
            </span>
          ))}
          {off > 0 && <span className="rounded bg-black px-2 py-0.5 text-[10px] font-bold text-white">-{off}%</span>}
        </div>
        {product.demo && (
          <span className="pointer-events-none absolute bottom-2 left-2 rounded bg-white/80 px-1.5 py-0.5 text-[9px] font-semibold tracking-widest text-neutral-500">
            DEMO
          </span>
        )}

        <button
          type="button"
          onClick={() => toggleFav(product.id)}
          aria-label={fav ? "Quitar de favoritos" : "Agregar a favoritos"}
          aria-pressed={fav}
          className="absolute right-2 top-2 grid h-9 w-9 place-items-center rounded-full bg-white/90 shadow-sm transition hover:scale-105"
        >
          <Heart className={`h-4 w-4 ${fav ? "fill-black" : ""}`} />
        </button>

        {!soldOut && !quick && (
          <button
            type="button"
            onClick={() => setQuick(true)}
            className="absolute bottom-2 right-2 flex h-9 items-center gap-1 rounded-full bg-black px-3 text-xs font-semibold text-white shadow transition hover:bg-neutral-800 md:translate-y-2 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 focus:opacity-100"
            aria-label={`Agregar ${product.name} al carrito`}
          >
            <Plus className="h-4 w-4" /> Agregar
          </button>
        )}

        {quick && (
          <div className="absolute inset-x-0 bottom-0 z-10 rounded-t-xl bg-white p-3 shadow-[0_-8px_24px_rgba(0,0,0,.12)]">
            <div className="mb-2 flex items-center justify-between">
              <span className="text-xs font-bold uppercase">Elige tu opción</span>
              <button type="button" onClick={() => setQuick(false)} aria-label="Cerrar">
                <X className="h-4 w-4" />
              </button>
            </div>
            <VariantPicker
              compact
              product={product}
              color={color}
              size={size}
              onColor={(c) => {
                setColor(c);
                if (size && !product.variants.some((v) => v.color === c && v.size === size && v.stock > 0)) setSize(requiresSize(product) ? null : size);
              }}
              onSize={setSize}
              showErrors={tried}
            />
            {tried && variant && variant.stock < 1 && (
              <p className="mt-2 text-xs text-red-600">Esta combinación está agotada.</p>
            )}
            <button type="button" onClick={onAdd} className="btn-primary mt-3 w-full py-2.5 text-xs">
              Agregar al carrito
            </button>
          </div>
        )}
      </div>

      <Link href={href} className="mt-3 block space-y-1">
        <p className="text-[11px] font-semibold uppercase tracking-wider text-kova-gold-dark">{brandOf(product)}</p>
        <h3 className="text-sm font-semibold leading-tight">{product.name}</h3>
        <p className="text-xs text-neutral-500">
          {product.colors.length} {product.colors.length === 1 ? "color" : "colores"} · Ref. {product.reference}
        </p>
        <p className="flex items-baseline gap-2 text-sm">
          <span className="font-bold">{formatCOP(product.price)}</span>
          {off > 0 && <span className="text-xs text-neutral-400 line-through">{formatCOP(product.compareAtPrice!)}</span>}
        </p>
      </Link>
    </article>
  );
}
