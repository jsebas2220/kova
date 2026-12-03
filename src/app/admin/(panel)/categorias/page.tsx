"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { childrenOf } from "@/lib/catalog";
import { slugify, uid } from "@/lib/format";
import type { Category, ProductKind } from "@/lib/types";
import { PageHeader, Panel, Toggle } from "@/components/admin/ui";
import { SingleImage } from "@/components/admin/ImageInput";

const KINDS: ProductKind[] = ["tenis", "camiseta", "pantalon", "sudadera", "chaqueta", "gorra", "bolso", "rinonera", "mochila", "accesorio"];

export default function CategoriesAdmin() {
  const categories = useShop((s) => s.categories);
  const products = useShop((s) => s.products);
  const { saveCategory, deleteCategory, moveCategory } = useShop.getState();
  const [editing, setEditing] = useState<Category | null>(null);

  const count = (id: string) => products.filter((p) => p.categories.includes(id)).length;
  const tops = childrenOf(categories, null);

  const remove = (c: Category) => {
    const kids = childrenOf(categories, c.id).length;
    if (confirm(`¿Eliminar "${c.name}"${kids ? ` y sus ${kids} subcategorías` : ""}? Los productos no se eliminan, solo se desvinculan.`)) deleteCategory(c.id);
  };

  const newCat = (parentId: string | null) =>
    setEditing({ id: "", slug: "", name: "", parentId, order: childrenOf(categories, parentId).length, showInHome: false, kind: "accesorio" });

  return (
    <>
      <PageHeader
        title="Categorías"
        subtitle="Crea, edita, elimina y reorganiza categorías y subcategorías del menú"
        actions={<button onClick={() => newCat(null)} className="btn-primary px-4 py-2"><Plus className="h-4 w-4" /> Nueva categoría</button>}
      />
      <div className="space-y-4">
        {tops.map((t, i) => (
          <Panel key={t.id}>
            <Row c={t} n={count(t.id)} first={i === 0} last={i === tops.length - 1} onEdit={() => setEditing(t)} onDelete={() => remove(t)} onMove={(d) => moveCategory(t.id, d)} top />
            <ul className="ml-6 mt-2 divide-y divide-neutral-100 border-l border-neutral-200 pl-4">
              {childrenOf(categories, t.id).map((c, j, arr) => (
                <li key={c.id}>
                  <Row c={c} n={count(c.id)} first={j === 0} last={j === arr.length - 1} onEdit={() => setEditing(c)} onDelete={() => remove(c)} onMove={(d) => moveCategory(c.id, d)} />
                </li>
              ))}
            </ul>
            <button onClick={() => newCat(t.id)} className="ml-10 mt-2 flex items-center gap-1 text-xs font-semibold underline-offset-2 hover:underline"><Plus className="h-3.5 w-3.5" /> Agregar subcategoría</button>
          </Panel>
        ))}
      </div>

      {editing && (
        <Editor
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(c) => {
            const id = c.id || (c.parentId ? `${c.parentId}-${c.slug}` : c.slug);
            if (!c.id && categories.some((x) => x.id === id)) return "Ya existe una categoría con ese nombre en este nivel.";
            if (categories.some((x) => x.id !== c.id && x.parentId === c.parentId && x.slug === c.slug)) return "Ya existe una categoría con esa URL en este nivel.";
            saveCategory({ ...c, id: id || uid("c_") });
            setEditing(null);
            return null;
          }}
        />
      )}
    </>
  );
}

function Row({ c, n, first, last, onEdit, onDelete, onMove, top }: { c: Category; n: number; first: boolean; last: boolean; onEdit: () => void; onDelete: () => void; onMove: (d: -1 | 1) => void; top?: boolean }) {
  return (
    <div className="flex items-center gap-3 py-2">
      <div className="flex flex-col">
        <button disabled={first} onClick={() => onMove(-1)} className="disabled:opacity-20" aria-label="Subir"><ArrowUp className="h-3.5 w-3.5" /></button>
        <button disabled={last} onClick={() => onMove(1)} className="disabled:opacity-20" aria-label="Bajar"><ArrowDown className="h-3.5 w-3.5" /></button>
      </div>
      <div className="flex-1">
        <span className={top ? "font-bold" : "text-sm"}>{c.name}</span>
        <span className="ml-2 text-xs text-neutral-400">/{c.slug} · {n} productos</span>
        {c.showInHome && <span className="ml-2 rounded bg-kova-gold/30 px-1.5 text-[10px] font-semibold">EN INICIO</span>}
      </div>
      <button onClick={onEdit} className="rounded p-2 hover:bg-neutral-100" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
      <button onClick={onDelete} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
    </div>
  );
}

function Editor({ initial, onClose, onSave }: { initial: Category; onClose: () => void; onSave: (c: Category) => string | null }) {
  const [c, setC] = useState(initial);
  const [err, setErr] = useState<string | null>(null);
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form
        className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl bg-white p-6"
        onSubmit={(e) => {
          e.preventDefault();
          const slug = c.slug || slugify(c.name);
          if (!c.name.trim() || !slug) return setErr("El nombre es obligatorio.");
          setErr(onSave({ ...c, name: c.name.trim(), slug }));
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase">{initial.id ? "Editar categoría" : "Nueva categoría"}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        <div className="space-y-4">
          <div>
            <label className="label">Nombre</label>
            <input className="input" value={c.name} onChange={(e) => setC({ ...c, name: e.target.value })} autoFocus />
          </div>
          <div>
            <label className="label">URL</label>
            <input className="input" value={c.slug} placeholder={slugify(c.name)} onChange={(e) => setC({ ...c, slug: slugify(e.target.value) })} />
            {initial.id && <p className="mt-1 text-xs text-neutral-500">Cambiar la URL afecta los enlaces ya compartidos.</p>}
          </div>
          <div>
            <label className="label">Imagen genérica (si no hay foto)</label>
            <select className="input" value={c.kind} onChange={(e) => setC({ ...c, kind: e.target.value as ProductKind })}>
              {KINDS.map((k) => <option key={k}>{k}</option>)}
            </select>
          </div>
          <SingleImage label="Foto de la tarjeta" value={c.image} onChange={(v) => setC({ ...c, image: v })} maxSize={900} />
          <Toggle checked={c.showInHome} onChange={(v) => setC({ ...c, showInHome: v })} label="Mostrar en la página principal" />
        </div>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        <button className="btn-primary mt-6 w-full">Guardar</button>
      </form>
    </div>
  );
}
