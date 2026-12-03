"use client";

import Link from "next/link";
import { useState } from "react";
import { Package, Search } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useHydrated } from "@/lib/store/hydration";
import { formatCOP, formatDate, ORDER_STATUS } from "@/lib/format";
import { waGeneral, waOrderStatus } from "@/lib/whatsapp";
import { WhatsAppIcon, WhatsAppLink } from "@/components/layout/WhatsAppButton";
import type { Order } from "@/lib/types";

// Cuenta de cliente: consulta de pedidos por número + celular.
// El registro con usuario y contraseña se habilita al conectar el backend.
export default function AccountPage() {
  const hydrated = useHydrated();
  const orders = useShop((s) => s.orders);
  const [number, setNumber] = useState("");
  const [phone, setPhone] = useState("");
  const [result, setResult] = useState<Order | null | undefined>(undefined);

  const search = (e: React.FormEvent) => {
    e.preventDefault();
    const n = number.trim().toUpperCase();
    const ph = phone.replace(/\D/g, "");
    setResult(orders.find((o) => o.number === n && o.customer.phone === ph) ?? null);
  };

  return (
    <div className="container-k max-w-3xl py-12">
      <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">Mi cuenta</h1>
      <p className="mt-2 text-neutral-600">Consulta el estado de tu pedido con el número que recibiste al comprar y tu celular.</p>

      <form onSubmit={search} className="mt-8 grid gap-4 rounded-2xl bg-kova-sand p-6 sm:grid-cols-[1fr_1fr_auto] sm:items-end">
        <div>
          <label htmlFor="num" className="label">Número de pedido</label>
          <input id="num" className="input" placeholder="KV-261203-XXXXX" value={number} onChange={(e) => setNumber(e.target.value)} required />
        </div>
        <div>
          <label htmlFor="cel" className="label">Celular</label>
          <input id="cel" className="input" inputMode="numeric" placeholder="3001234567" value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </div>
        <button className="btn-primary" disabled={!hydrated}><Search className="h-4 w-4" /> Consultar</button>
      </form>

      {result === null && (
        <div className="mt-6 rounded-xl border border-neutral-200 p-6 text-sm">
          <p>No encontramos un pedido con esos datos en este dispositivo.</p>
          <p className="mt-2 text-neutral-600">Escríbenos por WhatsApp y con gusto te ayudamos.</p>
          <WhatsAppLink text={number ? waOrderStatus(number) : waGeneral()} className="btn mt-4 bg-[#25D366] text-white">
            <WhatsAppIcon className="h-4 w-4" /> Consultar por WhatsApp
          </WhatsAppLink>
        </div>
      )}

      {result && (
        <div className="mt-6 rounded-2xl border border-neutral-200 p-6">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <p className="font-mono text-lg font-bold">{result.number}</p>
              <p className="text-xs text-neutral-500">{formatDate(result.createdAt, true)}</p>
            </div>
            <span className={`rounded-full px-3 py-1 text-xs font-semibold ${ORDER_STATUS[result.status].tone}`}>{ORDER_STATUS[result.status].label}</span>
          </div>
          <ul className="mt-4 space-y-1 text-sm">
            {result.items.map((i) => (
              <li key={i.variantId}>{i.quantity} x {i.name} — Talla {i.size}, {i.color}</li>
            ))}
          </ul>
          <p className="mt-3 font-bold">Total: {formatCOP(result.total)}{result.shipping == null ? " + envío" : ""} · Contraentrega</p>
          {result.trackingNumber && (
            <p className="mt-2 flex items-center gap-2 text-sm"><Package className="h-4 w-4" /> {result.carrier} · Guía {result.trackingNumber}</p>
          )}
          <ol className="mt-5 space-y-2 border-l border-neutral-200 pl-4 text-sm">
            {result.history.map((h, k) => (
              <li key={k}>
                <span className="font-semibold">{ORDER_STATUS[h.status].label}</span>{" "}
                <span className="text-xs text-neutral-500">{formatDate(h.at, true)}</span>
              </li>
            ))}
          </ol>
          <WhatsAppLink text={waOrderStatus(result.number)} className="btn-outline mt-5">
            <WhatsAppIcon className="h-4 w-4 text-[#25D366]" /> Preguntar por mi pedido
          </WhatsAppLink>
        </div>
      )}

      <div className="mt-10 rounded-xl border border-dashed border-neutral-300 p-5 text-sm text-neutral-600">
        <p className="font-semibold text-black">¿Buscas tus favoritos?</p>
        <p className="mt-1">Tus favoritos y tu carrito se guardan en este dispositivo. <Link href="/favoritos" className="underline">Ver favoritos</Link>.</p>
      </div>
    </div>
  );
}
