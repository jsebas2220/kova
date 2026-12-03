"use client";

import type { Product } from "@/lib/types";
import { requiresSize } from "@/lib/catalog";

/** Selector de color y talla. Marca agotadas las combinaciones sin inventario. */
export function VariantPicker({
  product,
  color,
  size,
  onColor,
  onSize,
  compact,
  showErrors,
}: {
  product: Product;
  color: string | null;
  size: string | null;
  onColor: (c: string) => void;
  onSize: (s: string) => void;
  compact?: boolean;
  showErrors?: boolean;
}) {
  const stockFor = (c: string | null, s: string) =>
    product.variants
      .filter((v) => v.size === s && (!c || v.color === c))
      .reduce((t, v) => t + v.stock, 0);
  const colorStock = (c: string) =>
    product.variants.filter((v) => v.color === c).reduce((t, v) => t + v.stock, 0);
  const needSize = requiresSize(product);

  return (
    <div className={compact ? "space-y-3" : "space-y-5"}>
      <div>
        <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
          <span>
            Color{color ? <span className="ml-1 font-normal normal-case text-neutral-600">: {color}</span> : null}
          </span>
          {showErrors && !color && <span className="text-red-600 normal-case">Selecciona un color</span>}
        </div>
        <div className="flex flex-wrap gap-2">
          {product.colors.map((c) => {
            const out = colorStock(c.name) === 0;
            const active = color === c.name;
            return (
              <button
                key={c.name}
                type="button"
                onClick={() => onColor(c.name)}
                title={out ? `${c.name} (agotado)` : c.name}
                aria-label={`Color ${c.name}${out ? " agotado" : ""}`}
                aria-pressed={active}
                className={`relative rounded-full border-2 p-0.5 transition ${
                  active ? "border-black" : "border-transparent hover:border-neutral-400"
                }`}
              >
                <span
                  className={`block rounded-full border border-black/10 ${compact ? "h-6 w-6" : "h-8 w-8"}`}
                  style={{ background: c.hex }}
                />
                {out && (
                  <span className="absolute inset-0 m-auto h-[2px] w-full rotate-45 bg-neutral-500" />
                )}
              </button>
            );
          })}
        </div>
      </div>

      {needSize && (
        <div>
          <div className="mb-2 flex items-center justify-between text-xs font-semibold uppercase tracking-wide">
            <span>Talla</span>
            {showErrors && !size && <span className="text-red-600 normal-case">Selecciona una talla</span>}
          </div>
          <div className={`grid gap-2 ${compact ? "grid-cols-4" : "grid-cols-4 sm:grid-cols-5"}`}>
            {product.sizes.map((s) => {
              const st = stockFor(color, s);
              const out = st === 0;
              const active = size === s;
              return (
                <button
                  key={s}
                  type="button"
                  disabled={out}
                  onClick={() => onSize(s)}
                  aria-pressed={active}
                  className={`rounded-md border text-sm transition ${compact ? "py-1.5" : "py-3"} ${
                    active
                      ? "border-black bg-black text-white"
                      : out
                        ? "cursor-not-allowed border-neutral-200 bg-neutral-50 text-neutral-300 line-through"
                        : "border-neutral-300 hover:border-black"
                  }`}
                >
                  {s}
                </button>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
