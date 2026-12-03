"use client";

import Link from "next/link";
import { use, useState } from "react";
import { ArrowLeft, Save } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatCOP, formatDate, ORDER_STATUS, ORDER_STATUS_FLOW } from "@/lib/format";
import { waLink } from "@/lib/whatsapp";
import { PageHeader, Panel, StatusBadge, Toggle } from "@/components/admin/ui";
import { ProductImage } from "@/components/product/ProductImage";
import { WhatsAppIcon } from "@/components/layout/WhatsAppButton";
import type { Order, OrderStatus } from "@/lib/types";

export default function OrderDetail({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const order = useShop((s) => s.orders.find((o) => o.id === id));
  if (!order) {
    return (
      <div>
        <p>Pedido no encontrado.</p>
        <Link href="/admin/pedidos" className="underline">Volver</Link>
      </div>
    );
  }
  return <Editor key={order.id} order={order} />;
}

function Editor({ order }: { order: Order }) {
  const updateOrder = useShop((s) => s.updateOrder);
  const carriers = useShop((s) => s.carriers);
  const [status, setStatus] = useState<OrderStatus>(order.status);
  const [note, setNote] = useState("");
  const [ship, setShip] = useState({
    carrier: order.carrier ?? "",
    trackingNumber: order.trackingNumber ?? "",
    shippedAt: order.shippedAt ?? "",
    deliveredAt: order.deliveredAt ?? "",
    adminNotes: order.adminNotes ?? "",
    paymentReceived: order.paymentReceived,
    shipping: order.shipping == null ? "" : String(order.shipping),
  });
  const [saved, setSaved] = useState(false);

  const c = order.customer;
  const restockWarning = (status === "cancelado" || status === "no-entregado") && status !== order.status && !order.stockReturned;

  const save = () => {
    const shippingVal = ship.shipping === "" ? null : Math.max(0, Number(ship.shipping) || 0);
    updateOrder(
      order.id,
      {
        status,
        carrier: ship.carrier || undefined,
        trackingNumber: ship.trackingNumber || undefined,
        shippedAt: ship.shippedAt || undefined,
        deliveredAt: ship.deliveredAt || undefined,
        adminNotes: ship.adminNotes || undefined,
        paymentReceived: ship.paymentReceived,
        shipping: shippingVal,
        total: order.subtotal + (shippingVal ?? 0),
      },
      note.trim() || undefined
    );
    setNote("");
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  const customerMsg = `Hola ${c.fullName.split(" ")[0]}, te escribimos de KOVA sobre tu pedido ${order.number}. Estado: ${ORDER_STATUS[status].label}.${ship.trackingNumber ? ` Transportadora: ${ship.carrier}. Guía: ${ship.trackingNumber}.` : ""}`;
  const toCustomer = waLink(`57${c.phone}`, customerMsg);

  return (
    <>
      <Link href="/admin/pedidos" className="mb-3 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-black"><ArrowLeft className="h-4 w-4" /> Pedidos</Link>
      <PageHeader
        title={`Pedido ${order.number}`}
        subtitle={`Registrado el ${formatDate(order.createdAt, true)} · Pago contraentrega`}
        actions={<StatusBadge status={order.status} />}
      />

      <div className="grid gap-6 xl:grid-cols-[1fr_380px]">
        <div className="space-y-6">
          <Panel title="Productos">
            <ul className="divide-y divide-neutral-100">
              {order.items.map((i) => (
                <li key={i.variantId} className="flex items-center gap-3 py-3">
                  <div className="relative aspect-[4/5] w-12 overflow-hidden rounded bg-neutral-100">
                    <ProductImage src={i.image} alt={i.name} kind={i.kind} color={i.colorHex} sizes="48px" />
                  </div>
                  <div className="flex-1 text-sm">
                    <p className="font-semibold">{i.name} <span className="font-normal text-neutral-500">· {i.reference}</span></p>
                    <p className="text-xs text-neutral-600">Talla: <strong>{i.size}</strong> · Color: <strong>{i.color}</strong> · Cantidad: <strong>{i.quantity}</strong></p>
                  </div>
                  <p className="text-sm">{formatCOP(i.unitPrice)} × {i.quantity} = <strong>{formatCOP(i.unitPrice * i.quantity)}</strong></p>
                </li>
              ))}
            </ul>
            <dl className="mt-3 space-y-1 border-t border-neutral-100 pt-3 text-sm">
              <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCOP(order.subtotal)}</dd></div>
              {order.discount > 0 && <div className="flex justify-between text-green-700"><dt>Descuentos incluidos</dt><dd>-{formatCOP(order.discount)}</dd></div>}
              <div className="flex justify-between"><dt>Envío</dt><dd>{order.shipping == null ? "Por confirmar" : formatCOP(order.shipping)}</dd></div>
              <div className="flex justify-between text-base font-bold"><dt>Total a cobrar</dt><dd>{formatCOP(order.total)}</dd></div>
            </dl>
          </Panel>

          <Panel title="Gestión del pedido">
            <div className="grid gap-4 sm:grid-cols-2">
              <div>
                <label className="label">Estado</label>
                <select className="input" value={status} onChange={(e) => setStatus(e.target.value as OrderStatus)}>
                  {ORDER_STATUS_FLOW.map((s) => <option key={s} value={s}>{ORDER_STATUS[s].label}</option>)}
                </select>
                {restockWarning && <p className="mt-1 text-xs text-amber-700">Al guardar, las unidades vuelven al inventario.</p>}
              </div>
              <div>
                <label className="label">Costo de envío (COP)</label>
                <input className="input" inputMode="numeric" placeholder="Por confirmar" value={ship.shipping} onChange={(e) => setShip({ ...ship, shipping: e.target.value.replace(/\D/g, "") })} />
              </div>
              <div>
                <label className="label">Transportadora</label>
                <input className="input" list="carriers" value={ship.carrier} onChange={(e) => setShip({ ...ship, carrier: e.target.value })} />
                <datalist id="carriers">{carriers.map((k) => <option key={k.id} value={k.name} />)}</datalist>
              </div>
              <div>
                <label className="label">Número de guía</label>
                <input className="input" value={ship.trackingNumber} onChange={(e) => setShip({ ...ship, trackingNumber: e.target.value })} />
              </div>
              <div>
                <label className="label">Fecha de despacho</label>
                <input type="date" className="input" value={ship.shippedAt} onChange={(e) => setShip({ ...ship, shippedAt: e.target.value })} />
              </div>
              <div>
                <label className="label">Fecha de entrega</label>
                <input type="date" className="input" value={ship.deliveredAt} onChange={(e) => setShip({ ...ship, deliveredAt: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <Toggle checked={ship.paymentReceived} onChange={(v) => setShip({ ...ship, paymentReceived: v })} label="Pago recibido (confirmado por la transportadora)" />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Observaciones internas</label>
                <textarea className="input min-h-20" value={ship.adminNotes} onChange={(e) => setShip({ ...ship, adminNotes: e.target.value })} />
              </div>
              <div className="sm:col-span-2">
                <label className="label">Nota para el historial (opcional)</label>
                <input className="input" placeholder="Ej: Cliente confirmó por WhatsApp" value={note} onChange={(e) => setNote(e.target.value)} />
              </div>
            </div>
            <button onClick={save} className="btn-primary mt-5"><Save className="h-4 w-4" /> {saved ? "Guardado" : "Guardar cambios"}</button>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Cliente">
            <dl className="space-y-2 text-sm">
              <Row k="Nombre" v={c.fullName} />
              <Row k="Celular" v={c.phone} />
              {c.email && <Row k="Correo" v={c.email} />}
              {c.document && <Row k="Documento" v={c.document} />}
              <Row k="Departamento" v={c.department} />
              <Row k="Ciudad" v={c.city} />
              <Row k="Barrio" v={c.neighborhood} />
              <Row k="Dirección" v={c.address} />
              {c.notes && <Row k="Indicaciones" v={c.notes} />}
            </dl>
            {toCustomer && (
              <a href={toCustomer} target="_blank" rel="noopener noreferrer" className="btn mt-4 w-full bg-[#25D366] text-white">
                <WhatsAppIcon className="h-4 w-4" /> Escribir al cliente
              </a>
            )}
          </Panel>
          <Panel title="Historial">
            <ol className="space-y-3 border-l border-neutral-200 pl-4 text-sm">
              {order.history.map((h, k) => (
                <li key={k}>
                  <StatusBadge status={h.status} />
                  <p className="mt-0.5 text-xs text-neutral-500">{formatDate(h.at, true)}</p>
                  {h.note && <p className="text-xs">{h.note}</p>}
                </li>
              ))}
            </ol>
          </Panel>
        </div>
      </div>
    </>
  );
}

function Row({ k, v }: { k: string; v: string }) {
  return (
    <div className="grid grid-cols-[110px_1fr] gap-2">
      <dt className="text-neutral-500">{k}</dt>
      <dd className="font-medium">{v}</dd>
    </div>
  );
}
