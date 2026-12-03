import type { Order, Product } from "./types";
import { formatCOP } from "./format";
import { brandOf } from "./product-media";

/** Construye un enlace wa.me. Si no hay número configurado devuelve null. */
export function waLink(number: string, text: string): string | null {
  const n = number.replace(/\D/g, "");
  if (!n) return null;
  return `https://wa.me/${n}?text=${encodeURIComponent(text)}`;
}

export const waGeneral = () =>
  "¡Hola KOVA! 👋 Quiero recibir asesoría sobre sus productos.";

export function waProduct(p: Product, opts: { size?: string; color?: string; url?: string }) {
  return [
    `¡Hola KOVA! Quiero consultar por este producto:`,
    `• ${brandOf(p)} ${p.name} (Ref. ${p.reference})`,
    opts.color ? `• Color: ${opts.color}` : null,
    opts.size ? `• Talla: ${opts.size}` : null,
    `• Precio: ${formatCOP(p.price)}`,
    `¿Está disponible?`,
    opts.url ?? null,
  ]
    .filter(Boolean)
    .join("\n");
}

export function waOrder(o: Order) {
  const items = o.items
    .map(
      (i) =>
        `• ${i.quantity} x ${i.brand ? i.brand + " " : ""}${i.name} (Ref. ${i.reference}) — Talla: ${i.size} — Color: ${i.color} — ${formatCOP(i.unitPrice * i.quantity)}`
    )
    .join("\n");
  const c = o.customer;
  return [
    `¡Hola KOVA! Acabo de hacer un pedido en la tienda online.`,
    ``,
    `*Pedido:* ${o.number}`,
    `*Cliente:* ${c.fullName}`,
    `*Celular:* ${c.phone}`,
    ``,
    `*Productos:*`,
    items,
    ``,
    `*Subtotal:* ${formatCOP(o.subtotal)}`,
    `*Envío:* ${o.shipping == null ? "Por confirmar" : formatCOP(o.shipping)}`,
    `*Total:* ${formatCOP(o.total)}${o.shipping == null ? " + envío" : ""}`,
    ``,
    `*Dirección:* ${c.address}, ${c.neighborhood}, ${c.city}, ${c.department}`,
    c.notes ? `*Indicaciones:* ${c.notes}` : null,
    `*Pago:* Contraentrega`,
    ``,
    `Quedo atento(a) a la confirmación.`,
  ]
    .filter((l) => l !== null)
    .join("\n");
}

export function waOrderStatus(number: string) {
  return `¡Hola KOVA! Quiero consultar el estado de mi pedido ${number}.`;
}
