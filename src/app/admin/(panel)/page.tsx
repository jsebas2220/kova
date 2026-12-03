"use client";

import Link from "next/link";
import { useMemo } from "react";
import { AlertTriangle, CheckCircle2, Clock, PackageCheck, Truck, Users, Wallet, XCircle } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatCOP, formatDate } from "@/lib/format";
import { PageHeader, Panel, StatusBadge } from "@/components/admin/ui";

export default function Dashboard() {
  const orders = useShop((s) => s.orders);
  const products = useShop((s) => s.products);
  const low = useShop((s) => s.settings.lowStockThreshold);

  const m = useMemo(() => {
    const by = (st: string[]) => orders.filter((o) => st.includes(o.status));
    const delivered = by(["entregado"]);
    const collected = delivered.filter((o) => o.paymentReceived);
    const customers = new Set(orders.map((o) => o.customer.phone)).size;
    // Más vendidos según pedidos reales (excluye cancelados / no entregados)
    const sold = new Map<string, { name: string; qty: number }>();
    orders
      .filter((o) => !["cancelado", "no-entregado"].includes(o.status))
      .forEach((o) => o.items.forEach((i) => {
        const cur = sold.get(i.productId) ?? { name: i.name, qty: 0 };
        sold.set(i.productId, { ...cur, qty: cur.qty + i.quantity });
      }));
    const lowStock = products.flatMap((p) =>
      p.variants.filter((v) => v.stock <= low).map((v) => ({ p, v }))
    );
    return {
      total: orders.length,
      pending: by(["nuevo", "pendiente"]).length,
      confirmed: by(["confirmado", "preparacion"]).length,
      shipped: by(["despachado", "en-camino"]).length,
      delivered: delivered.length,
      notDelivered: by(["no-entregado"]).length,
      cancelled: by(["cancelado"]).length,
      collectedAmount: collected.reduce((t, o) => t + o.total, 0),
      pipelineAmount: by(["nuevo", "pendiente", "confirmado", "preparacion", "despachado", "en-camino"]).reduce((t, o) => t + o.total, 0),
      customers,
      top: Array.from(sold.values()).sort((a, b) => b.qty - a.qty).slice(0, 5),
      lowStock,
      outOfStock: lowStock.filter((x) => x.v.stock === 0).length,
    };
  }, [orders, products, low]);

  const cards = [
    { label: "Total de pedidos", value: m.total, icon: PackageCheck, href: "/admin/pedidos" },
    { label: "Pendientes", value: m.pending, icon: Clock, href: "/admin/pedidos?estado=pendientes", tone: "text-amber-600" },
    { label: "Confirmados / en preparación", value: m.confirmed, icon: CheckCircle2, href: "/admin/pedidos?estado=confirmado" },
    { label: "Despachados / en camino", value: m.shipped, icon: Truck, href: "/admin/pedidos?estado=despachado" },
    { label: "Entregados y pagados", value: m.delivered, icon: Wallet, href: "/admin/pedidos?estado=entregado", tone: "text-green-600" },
    { label: "No entregados", value: m.notDelivered, icon: XCircle, href: "/admin/pedidos?estado=no-entregado", tone: "text-red-600" },
    { label: "Clientes", value: m.customers, icon: Users, href: "/admin/clientes" },
    { label: "Variantes con inventario bajo", value: m.lowStock.length, icon: AlertTriangle, href: "/admin/inventario?filtro=bajo", tone: "text-amber-600" },
  ];

  return (
    <>
      <PageHeader title="Dashboard" subtitle="Resumen de la operación de la tienda" />
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="rounded-xl bg-black p-6 text-white">
          <p className="text-xs uppercase tracking-widest text-kova-gold">Ventas cobradas</p>
          <p className="mt-2 text-3xl font-bold">{formatCOP(m.collectedAmount)}</p>
          <p className="mt-1 text-xs text-white/60">Solo pedidos entregados con pago confirmado</p>
        </div>
        <div className="rounded-xl bg-white p-6 shadow-sm">
          <p className="text-xs uppercase tracking-widest text-neutral-500">Por cobrar (pedidos en curso)</p>
          <p className="mt-2 text-3xl font-bold">{formatCOP(m.pipelineAmount)}</p>
          <p className="mt-1 text-xs text-neutral-500">Pedidos realizados aún no entregados. No es venta efectiva.</p>
        </div>
      </div>

      <div className="mt-4 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {cards.map(({ label, value, icon: Icon, href, tone }) => (
          <Link key={label} href={href} className="rounded-xl bg-white p-5 shadow-sm transition hover:shadow-md">
            <Icon className={`h-5 w-5 ${tone ?? "text-neutral-500"}`} />
            <p className="mt-3 text-2xl font-bold">{value}</p>
            <p className="text-xs text-neutral-500">{label}</p>
          </Link>
        ))}
      </div>

      <div className="mt-6 grid gap-6 xl:grid-cols-3">
        <Panel title="Últimos pedidos" className="xl:col-span-2" actions={<Link href="/admin/pedidos" className="text-xs underline">Ver todos</Link>}>
          {orders.length === 0 ? (
            <p className="text-sm text-neutral-500">Aún no hay pedidos. Haz una compra de prueba en la tienda para verlo aquí.</p>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <tbody className="divide-y divide-neutral-100">
                  {orders.slice(0, 8).map((o) => (
                    <tr key={o.id}>
                      <td className="py-2.5"><Link href={`/admin/pedidos/${o.id}`} className="font-mono font-semibold hover:underline">{o.number}</Link></td>
                      <td className="py-2.5">{o.customer.fullName}</td>
                      <td className="py-2.5 text-neutral-500">{formatDate(o.createdAt)}</td>
                      <td className="py-2.5 font-semibold">{formatCOP(o.total)}</td>
                      <td className="py-2.5"><StatusBadge status={o.status} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>
        <div className="space-y-6">
          <Panel title="Más vendidos (pedidos)">
            {m.top.length === 0 ? (
              <p className="text-sm text-neutral-500">Sin datos todavía.</p>
            ) : (
              <ol className="space-y-2 text-sm">
                {m.top.map((t, i) => (
                  <li key={t.name} className="flex justify-between"><span>{i + 1}. {t.name}</span><span className="font-semibold">{t.qty} u.</span></li>
                ))}
              </ol>
            )}
          </Panel>
          <Panel title="Inventario bajo" actions={<Link href="/admin/inventario?filtro=bajo" className="text-xs underline">Gestionar</Link>}>
            <p className="mb-2 text-xs text-neutral-500">{m.outOfStock} variantes agotadas · umbral: {low} u.</p>
            <ul className="max-h-60 space-y-1.5 overflow-y-auto text-sm">
              {m.lowStock.slice(0, 15).map(({ p, v }) => (
                <li key={v.id} className="flex justify-between gap-2">
                  <span className="truncate">{p.name} · {v.color} · {v.size}</span>
                  <span className={`font-semibold ${v.stock === 0 ? "text-red-600" : "text-amber-600"}`}>{v.stock}</span>
                </li>
              ))}
            </ul>
          </Panel>
        </div>
      </div>
    </>
  );
}
