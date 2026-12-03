"use client";

import Link from "next/link";
import { Minus, Plus, Trash2 } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import type { CartItemView } from "@/lib/store/cart-view";
import { formatCOP } from "@/lib/format";
import { requiresSize } from "@/lib/catalog";
import { ProductImage } from "../product/ProductImage";
import { imagesOf } from "@/lib/product-media";

/** Línea del carrito: foto, nombre, talla, color, cantidad, precio unitario y subtotal. */
export function CartLineItem({ item, editable = true, onNavigate }: { item: CartItemView; editable?: boolean; onNavigate?: () => void }) {
  const { product, variant, quantity, unitPrice, lineTotal, available, colorHex } = item;
  const setQuantity = useCart((s) => s.setQuantity);
  const remove = useCart((s) => s.remove);
  const changeVariant = useCart((s) => s.changeVariant);
  const over = quantity > available;

  const variantsFor = (color: string, size: string) =>
    product.variants.find((v) => v.color === color && v.size === size);

  return (
    <li className="flex gap-3 py-4">
      <Link
        href={`/producto/${product.slug}`}
        onClick={onNavigate}
        className="relative aspect-[4/5] w-24 shrink-0 overflow-hidden rounded-md bg-kova-sand sm:w-28"
      >
        <ProductImage src={imagesOf(product)[0]} alt={product.name} kind={product.kind} color={colorHex} sizes="112px" />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col">
        <div className="flex justify-between gap-2">
          <Link href={`/producto/${product.slug}`} onClick={onNavigate} className="text-sm font-semibold leading-tight hover:underline">
            {product.name}
          </Link>
          <span className="shrink-0 text-sm font-bold">{formatCOP(lineTotal)}</span>
        </div>
        <p className="mt-0.5 text-xs text-neutral-500">Ref. {product.reference} · {formatCOP(unitPrice)} c/u</p>

        {editable ? (
          <div className="mt-2 flex flex-wrap gap-2 text-xs">
            <label className="flex items-center gap-1">
              <span className="text-neutral-500">Color</span>
              <select
                className="rounded border border-neutral-300 px-1.5 py-1"
                value={variant.color}
                onChange={(e) => {
                  const nv =
                    variantsFor(e.target.value, variant.size) ??
                    product.variants.find((v) => v.color === e.target.value && v.stock > 0);
                  if (nv) changeVariant(variant.id, nv.id);
                }}
                aria-label="Cambiar color"
              >
                {product.colors.map((c) => (
                  <option key={c.name} value={c.name}>{c.name}</option>
                ))}
              </select>
            </label>
            {requiresSize(product) && (
              <label className="flex items-center gap-1">
                <span className="text-neutral-500">Talla</span>
                <select
                  className="rounded border border-neutral-300 px-1.5 py-1"
                  value={variant.size}
                  onChange={(e) => {
                    const nv = variantsFor(variant.color, e.target.value);
                    if (nv) changeVariant(variant.id, nv.id);
                  }}
                  aria-label="Cambiar talla"
                >
                  {product.sizes.map((s) => {
                    const v = variantsFor(variant.color, s);
                    return (
                      <option key={s} value={s} disabled={!v || v.stock === 0}>
                        {s}{!v || v.stock === 0 ? " (agotada)" : ""}
                      </option>
                    );
                  })}
                </select>
              </label>
            )}
          </div>
        ) : (
          <p className="mt-1 text-xs text-neutral-600">
            Color: {variant.color}{requiresSize(product) ? ` · Talla: ${variant.size}` : ""} · Cant: {quantity}
          </p>
        )}

        {over && (
          <p className="mt-1 text-xs font-medium text-red-600">
            {available === 0 ? "Esta variante se agotó." : `Solo quedan ${available} unidades.`}
          </p>
        )}

        {editable && (
          <div className="mt-auto flex items-center justify-between pt-2">
            <div className="flex items-center rounded-full border border-neutral-300">
              <button
                type="button"
                className="grid h-8 w-8 place-items-center"
                onClick={() => setQuantity(variant.id, quantity - 1)}
                aria-label="Disminuir cantidad"
              >
                <Minus className="h-3.5 w-3.5" />
              </button>
              <span className="w-7 text-center text-sm" aria-live="polite">{quantity}</span>
              <button
                type="button"
                className="grid h-8 w-8 place-items-center disabled:opacity-30"
                onClick={() => setQuantity(variant.id, quantity + 1)}
                disabled={quantity >= available}
                aria-label="Aumentar cantidad"
              >
                <Plus className="h-3.5 w-3.5" />
              </button>
            </div>
            <button
              type="button"
              onClick={() => remove(variant.id)}
              className="flex items-center gap-1 text-xs text-neutral-500 hover:text-red-600"
            >
              <Trash2 className="h-3.5 w-3.5" /> Eliminar
            </button>
          </div>
        )}
      </div>
    </li>
  );
}
