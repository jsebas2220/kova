"use client";

import { X } from "lucide-react";
import type { ProductKind } from "@/lib/types";

// Guía de tallas ORIENTATIVA. Debe ajustarse a las medidas reales de los productos KOVA.
const SHOES = [
  ["35", "22.5"], ["36", "23.0"], ["37", "23.5"], ["38", "24.5"], ["39", "25.0"],
  ["40", "25.5"], ["41", "26.5"], ["42", "27.0"], ["43", "27.5"], ["44", "28.5"],
];
const TOPS = [
  ["XS", "82-86", "64-68"], ["S", "88-94", "70-76"], ["M", "96-102", "78-84"],
  ["L", "104-110", "86-92"], ["XL", "112-118", "94-100"],
];
const PANTS = [
  ["28 / 6", "71-73"], ["30 / 8", "76-78"], ["32 / 10", "81-83"], ["34 / 12", "86-88"], ["36 / 14", "91-93"],
];

export function SizeGuide({ kind, onClose }: { kind: ProductKind; onClose: () => void }) {
  const isShoe = kind === "tenis";
  const isPants = kind === "pantalon";
  return (
    <div className="fixed inset-0 z-[70] grid place-items-center p-4" role="dialog" aria-modal="true" aria-label="Guía de tallas">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="relative max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl bg-white p-6">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-2xl font-bold uppercase">Guía de tallas</h2>
          <button onClick={onClose} aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              {isShoe ? (<><th className="py-2">Talla (COL)</th><th>Largo del pie (cm)</th></>)
                : isPants ? (<><th className="py-2">Talla</th><th>Cintura (cm)</th></>)
                : (<><th className="py-2">Talla</th><th>Pecho (cm)</th><th>Cintura (cm)</th></>)}
            </tr>
          </thead>
          <tbody>
            {(isShoe ? SHOES : isPants ? PANTS : TOPS).map((r) => (
              <tr key={r[0]} className="border-b border-neutral-100">
                {r.map((c, i) => <td key={i} className="py-2">{c}</td>)}
              </tr>
            ))}
          </tbody>
        </table>
        <p className="mt-4 text-xs text-neutral-500">
          {isShoe
            ? "Mide tu pie desde el talón hasta el dedo más largo. Si estás entre dos tallas, elige la mayor."
            : "Mide sobre el cuerpo, sin ajustar la cinta. Si estás entre dos tallas, elige la mayor."}{" "}
          Medidas orientativas: ante cualquier duda escríbenos por WhatsApp.
        </p>
      </div>
    </div>
  );
}
