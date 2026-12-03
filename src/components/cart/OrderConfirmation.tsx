"use client";

import Link from "next/link";
import { use } from "react";
import { CheckCircle2 } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useHydrated } from "@/lib/store/hydration";
import { formatCOP, formatDate, ORDER_STATUS } from "@/lib/format";
import { waOrder } from "@/lib/whatsapp";
import { ProductImage } from "@/components/product/ProductImage";
import { WhatsAppIcon, WhatsAppLink } from "@/components/layout/WhatsAppButton";

export function OrderConfirmation({ params }: { params: Promise<{ numero: string }> }) {
  const { numero } = use(params);
  const hydrated = useHydrated();
  const order = useShop((s) => s.orders.find((o) => o.number === decodeURIComponent(numero)));
  const hasNumber = useShop((s) => !!s.settings.whatsappNumber);

  if (!hydrated) return <div className="container-k py-32 text-center text-neutral-400">Cargando…</div>;
  if (!order)
    return (
      <div className="container-k py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase">Pedido no encontrado</h1>
        <p className="mt-2 text-neutral-600">Consulta tu pedido desde “Mi cuenta” o escríbenos por WhatsApp.</p>
        <Link href="/cuenta" className="btn-primary mt-6">Consultar pedido</Link>
      </div>
    );

  const c = order.customer;
  return (
    <div className="container-k max-w-3xl py-12">
      <div className="text-center">
        <CheckCircle2 className="mx-auto h-14 w-14 text-kova-gold" />
        <h1 className="font-display mt-4 text-4xl font-extrabold uppercase sm:text-5xl">¡Gracias por elegir KOVA!</h1>
        <p className="mx-auto mt-3 max-w-xl text-neutral-600">
          Tu pedido ha sido registrado correctamente. Nuestro equipo revisará la información y podrá comunicarse contigo para confirmar los detalles de entrega.
        </p>
      </div>

      <div className="mt-8 rounded-2xl border border-neutral-200 p-6">
        <div className="grid gap-4 text-sm sm:grid-cols-2">
          <Info label="Número del pedido" value={<span className="font-mono text-base font-bold">{order.number}</span>} />
          <Info label="Fecha" value={formatDate(order.createdAt, true)} />
          <Info label="Cliente" value={c.fullName} />
          <Info label="Estado" value={ORDER_STATUS[order.status].label} />
          <Info label="Dirección" value={`${c.address}, ${c.neighborhood}, ${c.city}, ${c.department}`} />
          <Info label="Método de pago" value={<span className="font-bold">CONTRAENTREGA</span>} />
        </div>

        <ul className="mt-6 divide-y divide-neutral-200 border-y border-neutral-200">
          {order.items.map((i) => (
            <li key={i.variantId} className="flex items-center gap-3 py-3">
              <div className="relative aspect-[4/5] w-14 shrink-0 overflow-hidden rounded bg-kova-sand">
                <ProductImage src={i.image} alt={i.name} kind={i.kind} color={i.colorHex} sizes="56px" />
              </div>
              <div className="flex-1 text-sm">
                <p className="font-semibold">{i.name}</p>
                <p className="text-xs text-neutral-600">Talla: {i.size} · Color: {i.color} · Cantidad: {i.quantity}</p>
              </div>
              <p className="text-sm font-semibold">{formatCOP(i.unitPrice * i.quantity)}</p>
            </li>
          ))}
        </ul>
        <dl className="mt-4 space-y-1 text-sm">
          <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCOP(order.subtotal)}</dd></div>
          <div className="flex justify-between"><dt>Envío</dt><dd>{order.shipping == null ? "Por confirmar" : order.shipping === 0 ? "Gratis" : formatCOP(order.shipping)}</dd></div>
          <div className="flex justify-between pt-2 text-lg font-bold"><dt>Total</dt><dd>{formatCOP(order.total)}{order.shipping == null ? " + envío" : ""}</dd></div>
        </dl>
        <p className="mt-4 rounded-lg bg-black px-3 py-3 text-center text-sm font-bold uppercase text-white">Tu pedido se paga al momento de recibirlo</p>
      </div>

      <div className="mt-6 flex flex-col gap-3 sm:flex-row">
        <WhatsAppLink text={waOrder(order)} className="btn flex-1 bg-[#25D366] py-4 text-white hover:bg-[#1fb857]">
          <WhatsAppIcon className="h-5 w-5" /> Enviar pedido a KOVA por WhatsApp
        </WhatsAppLink>
        <Link href="/tienda" className="btn-outline flex-1 py-4">Seguir comprando</Link>
      </div>
      {!hasNumber && (
        <p className="mt-3 text-center text-xs text-neutral-500">El número de WhatsApp de KOVA aún no está configurado.</p>
      )}
      <p className="mt-6 text-center text-xs text-neutral-500">Guarda tu número de pedido para consultarlo en “Mi cuenta”.</p>
    </div>
  );
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-wide text-neutral-500">{label}</p>
      <p className="mt-0.5">{value}</p>
    </div>
  );
}
