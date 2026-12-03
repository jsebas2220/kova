"use client";

import Link from "next/link";
import { ShoppingBag, Truck, Wallet } from "lucide-react";
import { useCartView } from "@/lib/store/cart-view";
import { useHydrated } from "@/lib/store/hydration";
import { formatCOP } from "@/lib/format";
import { CartLineItem } from "@/components/cart/CartLineItem";

export default function CartPage() {
  const hydrated = useHydrated();
  const { items, subtotal, discount, count, hasStockIssues } = useCartView();

  if (!hydrated) return <div className="container-k py-32 text-center text-neutral-400">Cargando carrito…</div>;

  if (!items.length)
    return (
      <div className="container-k flex flex-col items-center py-24 text-center">
        <ShoppingBag className="h-14 w-14 text-neutral-300" />
        <h1 className="font-display mt-4 text-4xl font-bold uppercase">Tu carrito está vacío</h1>
        <p className="mt-2 text-neutral-600">Descubre nuestras colecciones y encuentra tu estilo.</p>
        <Link href="/tienda" className="btn-primary mt-6">Continuar comprando</Link>
      </div>
    );

  return (
    <div className="container-k py-10">
      <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">Carrito <span className="text-xl text-neutral-400">({count})</span></h1>
      <div className="mt-8 grid gap-10 lg:grid-cols-[1fr_380px]">
        <ul className="divide-y divide-neutral-200 border-y border-neutral-200">
          {items.map((it) => <CartLineItem key={it.variant.id} item={it} />)}
        </ul>
        <aside className="h-fit space-y-4 rounded-2xl bg-kova-sand p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-bold uppercase">Resumen</h2>
          <dl className="space-y-2 text-sm">
            {discount > 0 && (
              <div className="flex justify-between text-green-700"><dt>Descuentos aplicados</dt><dd>-{formatCOP(discount)}</dd></div>
            )}
            <div className="flex justify-between"><dt>Subtotal</dt><dd className="font-semibold">{formatCOP(subtotal)}</dd></div>
            <div className="flex justify-between text-neutral-600"><dt>Envío</dt><dd>Se calcula con tu dirección</dd></div>
            <div className="flex justify-between border-t border-neutral-300 pt-3 text-base font-bold"><dt>Total parcial</dt><dd>{formatCOP(subtotal)}</dd></div>
          </dl>
          <div className="flex items-center gap-2 rounded-lg bg-black px-3 py-2.5 text-xs font-bold uppercase text-white">
            <Wallet className="h-4 w-4 text-kova-gold" /> Compra ahora y paga cuando recibas
          </div>
          <Link href="/checkout" aria-disabled={hasStockIssues} className={`btn-primary w-full py-4 ${hasStockIssues ? "pointer-events-none opacity-50" : ""}`}>
            Finalizar pedido
          </Link>
          {hasStockIssues && <p className="text-xs text-red-600">Ajusta las cantidades marcadas para continuar.</p>}
          <Link href="/tienda" className="btn-outline w-full">Continuar comprando</Link>
          <p className="flex items-start gap-2 text-xs text-neutral-600"><Truck className="mt-0.5 h-4 w-4 shrink-0" /> Envíos a toda Colombia, sujetos a cobertura.</p>
        </aside>
      </div>
    </div>
  );
}
