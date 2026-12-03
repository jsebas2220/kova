"use client";

import Link from "next/link";
import { useEffect } from "react";
import { ShoppingBag, Truck, X } from "lucide-react";
import { useCart } from "@/lib/store/cart";
import { useCartView } from "@/lib/store/cart-view";
import { formatCOP } from "@/lib/format";
import { CartLineItem } from "./CartLineItem";

export function CartDrawer() {
  const open = useCart((s) => s.drawerOpen);
  const close = useCart((s) => s.closeDrawer);
  const { items, subtotal, count, hasStockIssues } = useCartView();
  useEffect(() => {
    if (!open) return;
    const k = (e: KeyboardEvent) => e.key === "Escape" && close();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [open, close]);

  if (!open) return null;
  return (
    <div className="fixed inset-0 z-[60]" role="dialog" aria-modal="true" aria-label="Carrito de compras">
      <div className="absolute inset-0 bg-black/50" onClick={close} />
      <aside className="absolute inset-y-0 right-0 flex w-full max-w-md animate-[slideIn_.25s_ease] flex-col bg-white">
        <div className="flex h-16 items-center justify-between border-b border-neutral-200 px-5">
          <h2 className="font-display text-xl font-bold uppercase">Tu carrito ({count})</h2>
          <button onClick={close} aria-label="Cerrar carrito" className="p-2">
            <X className="h-5 w-5" />
          </button>
        </div>

        {items.length === 0 ? (
          <div className="flex flex-1 flex-col items-center justify-center gap-4 p-8 text-center">
            <ShoppingBag className="h-12 w-12 text-neutral-300" />
            <p className="text-neutral-600">Tu carrito está vacío.</p>
            <Link href="/tienda" onClick={close} className="btn-primary">Ver productos</Link>
          </div>
        ) : (
          <>
            <ul className="flex-1 divide-y divide-neutral-200 overflow-y-auto px-5">
              {items.map((it) => (
                <CartLineItem key={it.variant.id} item={it} onNavigate={close} />
              ))}
            </ul>
            <div className="space-y-3 border-t border-neutral-200 p-5">
              <div className="flex justify-between text-sm">
                <span>Subtotal</span>
                <span className="font-bold">{formatCOP(subtotal)}</span>
              </div>
              <p className="flex items-center gap-2 text-xs text-neutral-500">
                <Truck className="h-4 w-4" /> El envío se calcula según tu destino en el siguiente paso.
              </p>
              <p className="rounded-md bg-kova-sand px-3 py-2 text-center text-xs font-semibold uppercase tracking-wide">
                Paga cuando recibas tu pedido
              </p>
              <Link
                href="/checkout"
                onClick={close}
                aria-disabled={hasStockIssues}
                className={`btn-primary w-full ${hasStockIssues ? "pointer-events-none opacity-50" : ""}`}
              >
                Finalizar pedido
              </Link>
              {hasStockIssues && <p className="text-center text-xs text-red-600">Ajusta las cantidades marcadas para continuar.</p>}
              <div className="flex gap-2">
                <button onClick={close} className="btn-outline flex-1 px-3">Continuar comprando</button>
                <Link href="/carrito" onClick={close} className="btn-outline flex-1 px-3">Ver carrito</Link>
              </div>
            </div>
          </>
        )}
      </aside>
    </div>
  );
}
