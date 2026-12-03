"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Download, Search } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatCOP, formatDate, ORDER_STATUS, ORDER_STATUS_FLOW } from "@/lib/format";
import { Empty, PageHeader, StatusBadge } from "@/components/admin/ui";
import type { Order, OrderStatus } from "@/lib/types";

const GROUPS: Record<string, OrderStatus[]> = {
  pendientes: ["nuevo", "pendiente"],
  confirmado: ["confirmado", "preparacion"],
  despachado: ["despachado", "en-camino"],
};

function OrdersInner() {
  const orders = useShop((s) => s.orders);
  const sp = useSearchParams();
  const [status, setStatus] = useState<string>(sp.get("estado") ?? "todos");
  const [q, setQ] = useState("");

  const list = useMemo(() => {
    let l = orders;
    if (status !== "todos") {
      const set = GROUPS[status] ?? [status];
      l = l.filter((o) => set.includes(o.status));
    }
    if (q.trim()) {
      const t = q.trim().toLowerCase();
      l = l.filter((o) => o.number.toLowerCase().includes(t) || o.customer.fullName.toLowerCase().includes(t) || o.customer.phone.includes(t));
    }
    return l;
  }, [orders, status, q]);

  const exportCsv = () => downloadCsv(list);

  return (
    <>
      <PageHeader
        title="Pedidos"
        subtitle={`${orders.length} pedidos registrados`}
        actions={<button onClick={exportCsv} className="btn-outline px-4 py-2" disabled={!list.length}><Download className="h-4 w-4" /> Exportar CSV</button>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input className="input pl-9" placeholder="Buscar por número, cliente o celular" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={status} onChange={(e) => setStatus(e.target.value)} aria-label="Filtrar por estado">
          <option value="todos">Todos los estados</option>
          <option value="pendientes">Nuevos + pendientes</option>
          <option value="confirmado">Confirmados + en preparación</option>
          <option value="despachado">Despachados + en camino</option>
          {ORDER_STATUS_FLOW.map((s) => <option key={s} value={s}>{ORDER_STATUS[s].label}</option>)}
        </select>
      </div>

      {list.length === 0 ? (
        <Empty>No hay pedidos con estos filtros.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[820px] text-sm">
            <thead className="border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              <tr>
                <th className="p-3">Pedido</th><th className="p-3">Fecha</th><th className="p-3">Cliente</th><th className="p-3">Celular</th>
                <th className="p-3">Destino</th><th className="p-3">Productos</th><th className="p-3">Total</th><th className="p-3">Estado</th><th className="p-3">Pago</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {list.map((o) => (
                <tr key={o.id} className="hover:bg-neutral-50">
                  <td className="p-3"><Link href={`/admin/pedidos/${o.id}`} className="font-mono font-semibold underline-offset-2 hover:underline">{o.number}</Link></td>
                  <td className="p-3 text-neutral-500">{formatDate(o.createdAt, true)}</td>
                  <td className="p-3">{o.customer.fullName}</td>
                  <td className="p-3">{o.customer.phone}</td>
                  <td className="p-3">{o.customer.city}, {o.customer.department}</td>
                  <td className="p-3">{o.items.reduce((t, i) => t + i.quantity, 0)} u.</td>
                  <td className="p-3 font-semibold">{formatCOP(o.total)}</td>
                  <td className="p-3"><StatusBadge status={o.status} /></td>
                  <td className="p-3">{o.paymentReceived ? <span className="text-xs font-semibold text-green-700">Cobrado</span> : <span className="text-xs text-neutral-400">Pendiente</span>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}

function downloadCsv(list: Order[]) {
  const esc = (v: unknown) => `"${String(v ?? "").replace(/"/g, '""')}"`;
  const rows = [
    ["Pedido", "Fecha", "Cliente", "Celular", "Departamento", "Ciudad", "Barrio", "Dirección", "Productos", "Subtotal", "Envío", "Total", "Estado", "Transportadora", "Guía", "Pago recibido"],
    ...list.map((o) => [
      o.number, o.createdAt, o.customer.fullName, o.customer.phone, o.customer.department, o.customer.city, o.customer.neighborhood, o.customer.address,
      o.items.map((i) => `${i.quantity}x ${i.name} (${i.size}/${i.color})`).join(" | "),
      o.subtotal, o.shipping ?? "", o.total, ORDER_STATUS[o.status].label, o.carrier ?? "", o.trackingNumber ?? "", o.paymentReceived ? "Sí" : "No",
    ]),
  ];
  const blob = new Blob(["﻿" + rows.map((r) => r.map(esc).join(";")).join("\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = `pedidos-kova-${new Date().toISOString().slice(0, 10)}.csv`;
  a.click();
  URL.revokeObjectURL(a.href);
}

export default function OrdersPage() {
  return (
    <Suspense>
      <OrdersInner />
    </Suspense>
  );
}
