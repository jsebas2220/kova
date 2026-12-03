import type { OrderStatus, Product } from "./types";

const cop = new Intl.NumberFormat("es-CO", {
  style: "currency",
  currency: "COP",
  maximumFractionDigits: 0,
});

export const formatCOP = (value: number) => cop.format(Math.round(value));

export const formatDate = (iso: string, withTime = false) =>
  new Date(iso).toLocaleString("es-CO", {
    dateStyle: "medium",
    ...(withTime ? { timeStyle: "short" } : {}),
  });

export function slugify(text: string) {
  return text
    .normalize("NFD")
    .replace(/[̀-ͯ]/g, "")
    .toLowerCase()
    .replace(/ñ/g, "n")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}

export function discountPercent(p: Pick<Product, "price" | "compareAtPrice">) {
  if (!p.compareAtPrice || p.compareAtPrice <= p.price) return 0;
  return Math.round(((p.compareAtPrice - p.price) / p.compareAtPrice) * 100);
}

export function totalStock(p: Product) {
  return p.variants.reduce((s, v) => s + Math.max(0, v.stock), 0);
}

export function uid(prefix = "") {
  const rand =
    typeof crypto !== "undefined" && "randomUUID" in crypto
      ? crypto.randomUUID().replace(/-/g, "").slice(0, 12)
      : Math.random().toString(36).slice(2, 14);
  return prefix + rand;
}

export const ORDER_STATUS: Record<OrderStatus, { label: string; tone: string }> = {
  nuevo: { label: "Nuevo pedido", tone: "bg-blue-100 text-blue-800" },
  pendiente: { label: "Pendiente de confirmación", tone: "bg-amber-100 text-amber-800" },
  confirmado: { label: "Confirmado", tone: "bg-indigo-100 text-indigo-800" },
  preparacion: { label: "En preparación", tone: "bg-purple-100 text-purple-800" },
  despachado: { label: "Despachado", tone: "bg-cyan-100 text-cyan-800" },
  "en-camino": { label: "En camino", tone: "bg-sky-100 text-sky-800" },
  entregado: { label: "Entregado y pagado", tone: "bg-green-100 text-green-800" },
  "no-entregado": { label: "No entregado", tone: "bg-red-100 text-red-800" },
  cancelado: { label: "Cancelado", tone: "bg-neutral-200 text-neutral-700" },
};

export const ORDER_STATUS_FLOW: OrderStatus[] = [
  "nuevo",
  "pendiente",
  "confirmado",
  "preparacion",
  "despachado",
  "en-camino",
  "entregado",
  "no-entregado",
  "cancelado",
];
