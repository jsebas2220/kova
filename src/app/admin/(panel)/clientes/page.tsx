"use client";

import Link from "next/link";
import { Fragment, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatCOP, formatDate } from "@/lib/format";
import { Empty, PageHeader, StatusBadge } from "@/components/admin/ui";
import type { Order } from "@/lib/types";

// Clientes derivados de los pedidos (identificados por celular).
// Solo visible para administradores autenticados.
export default function CustomersAdmin() {
  const orders = useShop((s) => s.orders);
  const subscribers = useShop((s) => s.subscribers);
  const [q, setQ] = useState("");
  const [open, setOpen] = useState<string | null>(null);

  const customers = useMemo(() => {
    const map = new Map<string, { name: string; phone: string; email?: string; city: string; orders: Order[] }>();
    for (const o of orders) {
      const k = o.customer.phone;
      const cur = map.get(k) ?? { name: o.customer.fullName, phone: k, email: o.customer.email, city: `${o.customer.city}, ${o.customer.department}`, orders: [] };
      cur.orders.push(o);
      map.set(k, cur);
    }
    let l = Array.from(map.values()).map((c) => ({
      ...c,
      delivered: c.orders.filter((o) => o.status === "entregado").length,
      collected: c.orders.filter((o) => o.paymentReceived).reduce((t, o) => t + o.total, 0),
      last: c.orders[0].createdAt,
    }));
    if (q.trim()) {
      const t = q.trim().toLowerCase();
      l = l.filter((c) => c.name.toLowerCase().includes(t) || c.phone.includes(t));
    }
    return l.sort((a, b) => b.last.localeCompare(a.last));
  }, [orders, q]);

  return (
    <>
      <PageHeader title="Clientes" subtitle={`${customers.length} clientes con pedidos · ${subscribers.length} suscritos al boletín`} />
      <div className="relative mb-4 max-w-md">
        <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
        <input className="input pl-9" placeholder="Buscar por nombre o celular" value={q} onChange={(e) => setQ(e.target.value)} />
      </div>
      {customers.length === 0 ? (
        <Empty>Aún no hay clientes. Aparecerán cuando se registren pedidos.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              <tr><th className="p-3">Cliente</th><th className="p-3">Celular</th><th className="p-3">Ciudad</th><th className="p-3">Pedidos</th><th className="p-3">Entregados</th><th className="p-3">Cobrado</th><th className="p-3">Último pedido</th></tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {customers.map((c) => (
                <Fragment key={c.phone}>
                  <tr className="cursor-pointer hover:bg-neutral-50" onClick={() => setOpen(open === c.phone ? null : c.phone)}>
                    <td className="p-3 font-medium">{c.name}{c.email && <span className="block text-xs text-neutral-400">{c.email}</span>}</td>
                    <td className="p-3">{c.phone}</td>
                    <td className="p-3">{c.city}</td>
                    <td className="p-3">{c.orders.length}</td>
                    <td className="p-3">{c.delivered}</td>
                    <td className="p-3 font-semibold">{formatCOP(c.collected)}</td>
                    <td className="p-3 text-neutral-500">{formatDate(c.last)}</td>
                  </tr>
                  {open === c.phone && (
                    <tr>
                      <td colSpan={7} className="bg-neutral-50 p-3">
                        <p className="mb-2 text-xs font-bold uppercase text-neutral-500">Historial de compras</p>
                        <ul className="space-y-1">
                          {c.orders.map((o) => (
                            <li key={o.id} className="flex flex-wrap items-center gap-3">
                              <Link href={`/admin/pedidos/${o.id}`} className="font-mono font-semibold hover:underline">{o.number}</Link>
                              <span className="text-neutral-500">{formatDate(o.createdAt)}</span>
                              <span>{formatCOP(o.total)}</span>
                              <StatusBadge status={o.status} />
                            </li>
                          ))}
                        </ul>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
