"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { Copy, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { discountPercent, formatCOP, totalStock, uid } from "@/lib/format";
import { Empty, PageHeader, Toggle } from "@/components/admin/ui";
import { ProductImage } from "@/components/product/ProductImage";
import { brandOf, folderEntry, imagesOf } from "@/lib/product-media";

export default function ProductsAdmin() {
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const saveProduct = useShop((s) => s.saveProduct);
  const deleteProduct = useShop((s) => s.deleteProduct);
  const [q, setQ] = useState("");
  const [cat, setCat] = useState("");
  const [state, setState] = useState("todos");

  const list = useMemo(() => {
    let l = products;
    if (q.trim()) {
      const t = q.trim().toLowerCase();
      l = l.filter((p) => p.name.toLowerCase().includes(t) || p.reference.toLowerCase().includes(t) || brandOf(p).toLowerCase().includes(t));
    }
    if (cat) l = l.filter((p) => p.categories.some((c) => c === cat || c.startsWith(cat + "-")));
    if (state === "activos") l = l.filter((p) => p.active);
    if (state === "inactivos") l = l.filter((p) => !p.active);
    if (state === "demo") l = l.filter((p) => p.demo);
    if (state === "agotados") l = l.filter((p) => totalStock(p) === 0);
    return l;
  }, [products, q, cat, state]);

  const duplicate = (id: string) => {
    const p = products.find((x) => x.id === id)!;
    const nid = uid("p_");
    const ref = `${p.reference}-COPIA`;
    saveProduct({
      ...p,
      id: nid,
      name: `${p.name} (copia)`,
      slug: `${p.slug}-copia-${nid.slice(-4)}`,
      reference: ref,
      active: false,
      soldCount: 0,
      createdAt: new Date().toISOString(),
      variants: p.variants.map((v) => ({ ...v, id: `${nid}-${v.id}`, sku: v.sku.replace(p.reference, ref), stock: 0 })),
    });
  };

  return (
    <>
      <PageHeader
        title="Productos"
        subtitle={`${products.length} productos · ${products.filter((p) => p.demo).length} de demostración`}
        actions={<Link href="/admin/productos/nuevo" className="btn-primary px-4 py-2"><Plus className="h-4 w-4" /> Nuevo producto</Link>}
      />
      <div className="mb-4 flex flex-wrap gap-3">
        <div className="relative min-w-60 flex-1">
          <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
          <input className="input pl-9" placeholder="Buscar por nombre o referencia" value={q} onChange={(e) => setQ(e.target.value)} />
        </div>
        <select className="input w-auto" value={cat} onChange={(e) => setCat(e.target.value)} aria-label="Categoría">
          <option value="">Todas las categorías</option>
          {categories.filter((c) => !c.parentId).map((c) => <option key={c.id} value={c.id}>{c.name}</option>)}
        </select>
        <select className="input w-auto" value={state} onChange={(e) => setState(e.target.value)} aria-label="Estado">
          <option value="todos">Todos</option>
          <option value="activos">Activos</option>
          <option value="inactivos">Inactivos</option>
          <option value="agotados">Agotados</option>
          <option value="demo">De demostración</option>
        </select>
      </div>

      {list.length === 0 ? (
        <Empty>No hay productos con estos filtros.</Empty>
      ) : (
        <div className="overflow-x-auto rounded-xl bg-white shadow-sm">
          <table className="w-full min-w-[860px] text-sm">
            <thead className="border-b border-neutral-200 text-left text-xs uppercase text-neutral-500">
              <tr><th className="p-3">Producto</th><th className="p-3">Referencia</th><th className="p-3">Precio</th><th className="p-3">Inventario</th><th className="p-3">Activo</th><th className="p-3 text-right">Acciones</th></tr>
            </thead>
            <tbody className="divide-y divide-neutral-100">
              {list.map((p) => {
                const stock = totalStock(p);
                const off = discountPercent(p);
                return (
                  <tr key={p.id} className="hover:bg-neutral-50">
                    <td className="p-3">
                      <div className="flex items-center gap-3">
                        <div className="relative aspect-[4/5] w-10 shrink-0 overflow-hidden rounded bg-neutral-100">
                          <ProductImage src={imagesOf(p)[0]} alt={p.name} kind={p.kind} color={p.colors[0]?.hex} sizes="40px" />
                        </div>
                        <div>
                          <Link href={`/admin/productos/${p.id}`} className="font-semibold hover:underline">{p.name}</Link>
                          <div className="flex gap-1">
                            {p.demo && <span className="rounded bg-amber-100 px-1.5 text-[10px] font-bold text-amber-800">DEMO</span>}
                            <span className="text-[10px] text-neutral-500">{brandOf(p)}</span>
                            {p.images.length ? (
                              <span className="rounded bg-green-100 px-1.5 text-[10px] text-green-800">{p.images.length} fotos (panel)</span>
                            ) : folderEntry(p.reference) ? (
                              <span className="rounded bg-green-100 px-1.5 text-[10px] text-green-800">{folderEntry(p.reference)!.images.length} fotos (carpeta)</span>
                            ) : (
                              <span className="rounded bg-neutral-100 px-1.5 text-[10px] text-neutral-500">sin fotos</span>
                            )}
                          </div>
                        </div>
                      </div>
                    </td>
                    <td className="p-3 font-mono text-xs">{p.reference}</td>
                    <td className="p-3">
                      {formatCOP(p.price)}
                      {off > 0 && <span className="ml-1 text-xs text-red-600">-{off}%</span>}
                    </td>
                    <td className="p-3"><span className={stock === 0 ? "font-semibold text-red-600" : ""}>{stock} u.</span> <span className="text-xs text-neutral-400">({p.variants.length} variantes)</span></td>
                    <td className="p-3"><Toggle checked={p.active} onChange={(v) => saveProduct({ ...p, active: v })} /></td>
                    <td className="p-3">
                      <div className="flex justify-end gap-1">
                        <Link href={`/admin/productos/${p.id}`} className="rounded p-2 hover:bg-neutral-100" aria-label="Editar"><Pencil className="h-4 w-4" /></Link>
                        <button onClick={() => duplicate(p.id)} className="rounded p-2 hover:bg-neutral-100" aria-label="Duplicar" title="Duplicar"><Copy className="h-4 w-4" /></button>
                        <button
                          onClick={() => confirm(`¿Eliminar "${p.name}"? Esta acción no se puede deshacer.`) && deleteProduct(p.id)}
                          className="rounded p-2 text-red-600 hover:bg-red-50"
                          aria-label="Eliminar"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </>
  );
}
