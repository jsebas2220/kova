"use client";

import Link from "next/link";
import { Suspense, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Search } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { Empty, PageHeader } from "@/components/admin/ui";

function InventoryInner() {
  const products = useShop((s) => s.products);
  const setVariantStock = useShop((s) => s.setVariantStock);
  const low = useShop((s) => s.settings.lowStockThreshold);
  const sp = useSearchParams();
  const [filter, setFilter] = useState(sp.get("filtro") ?? "todos");
  const [q, setQ] = useState("");

  const rows = useMemo(() => {
    let r = products.flatMap((p) => p.variants.map((v) => ({ p, v })));
    if (q.trim()) {
      const t = q.trim().toLowerCase();
      r = r.filter(({ p, v }) => p.name.toLowerCase().includes(t) || p.reference.toLowerCase().includes(t) || v.sku.toLowerCase().includes(t));
    }
    if (filter === "agotados") r = r.filter(({ v }) => v.stock === 0);
    if (filter === "bajo") r = r.filter(({ v }) => v.stock <= low);
    return r;
  }, [products, q, filter, low]);

  const totals = useMemo(() => {
    const all = products.flatMap((p) => p.variants);
    return {
      units: all.reduce((t, v) => t + v.stock, 0),
      variants: all.length,
      out: all.filter((v) => v.stock === 0).length,
      low: all.filter((v) => v.stock > 0 && v.stock <= low).length,
      productsOut: products.filter((p) => p.variants.every((v) => v.stock === 0)).length,
    };
  }, [products, low]);

  return (
    <>
      <PageHeader title="Inventario" subtitle="Control de existencias por variante (producto + talla + color)" />
      <div className="mb-5 grid grid-cols-2 gap-3 md:grid-cols-5">
        {[
          ["Unidades totales", totals.units],
          ["Variantes", totals.variants],
          ["Variantes agotadas", totals.out],
          [`Inventario bajo (≤${low})`, totals.low],
          ["Productos agotados", totals.productsOut],
        ].map(([l, v]) => (
          <div key={l as string} className="rounded-xl bg-white p-4 shadow-sm">
            <p className="text-xl font-bold">{v}</p>
            <p className="text-xs text-neutral-500">{l}</p>
          </div>
        ))}
      </div>
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input className="input pl-9" placeholder="Buscar producto, referencia o SKU" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={filter} onChange={(e) => setFilter(e.target.value)} aria-label="Filtro">
          <option value="todos">Todas las variantes</option>
          <option value="bajo">Inventario bajo / agotado</option>
          <option value="agotados">Solo agotadas</option>
        </select>
      </div>
      {rows.length === 0 ? (
        <Empty>No hay variantes con este filtro.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[720px] text-sm">
            <thead className="border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              <tr><th className="p-3">Producto</th><th className="p-3">Color</th><th className="p-3">Talla</th><th className="p-3">SKU</th><th className="p-3">Estado</th><th className="w-36 p-3">Existencias</th></tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {rows.slice(0, 500).map(({ p, v }) => (
                <tr key={v.id}>
                  <td className="p-3"><Link href={`/admin/productos/${p.id}`} className="font-medium hover:underline">{p.name}</Link> <span className="text-xs text-neutral-400">{p.reference}</span></td>
                  <td className="p-3">{v.color}</td>
                  <td className="p-3">{v.size}</td>
                  <td className="p-3 font-mono text-xs text-neutral-500">{v.sku}</td>
                  <td className="p-3">
                    {v.stock === 0 ? <span className="rounded-full bg-red-100 px-2 py-0.5 text-xs font-semibold text-red-700">Agotado</span>
                      : v.stock <= low ? <span className="rounded-full bg-amber-100 px-2 py-0.5 text-xs font-semibold text-amber-800">Bajo</span>
                      : <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs font-semibold text-green-800">OK</span>}
                  </td>
                  <td className="p-3">
                    <div className="flex items-center gap-1">
                      <button className="h-8 w-8 rounded border border-neutral-300" onClick={() => setVariantStock(p.id, v.id, v.stock - 1)} aria-label="Restar">−</button>
                      <input
                        type="number"
                        min={0}
                        className="input w-16 px-2 py-1.5 text-center"
                        value={v.stock}
                        onChange={(e) => setVariantStock(p.id, v.id, Number(e.target.value) || 0)}
                        aria-label={`Existencias ${p.name} ${v.color} ${v.size}`}
                      />
                      <button className="h-8 w-8 rounded border border-neutral-300" onClick={() => setVariantStock(p.id, v.id, v.stock + 1)} aria-label="Sumar">+</button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {rows.length > 500 && <p className="p-3 text-xs text-neutral-500">Mostrando 500 de {rows.length}. Usa el buscador para acotar.</p>}
        </div>
      )}
    </>
  );
}

export default function InventoryPage() {
  return <Suspense><InventoryInner /></Suspense>;
}
