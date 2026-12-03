"use client";

import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Plus, Save, Trash2, X } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { COLLECTIONS, childrenOf } from "@/lib/catalog";
import { discountPercent, formatCOP, slugify, uid } from "@/lib/format";
import type { Gender, Product, ProductColor, ProductKind, ProductTag, Variant } from "@/lib/types";
import { ImageList } from "./ImageInput";
import { allFolderBrands, folderEntry } from "@/lib/product-media";
import { Panel, Toggle } from "./ui";

const KINDS: [ProductKind, string][] = [
  ["tenis", "Tenis / calzado"], ["camiseta", "Camiseta / camisa / blusa"], ["pantalon", "Pantalón / jogger / legging / bermuda"],
  ["sudadera", "Sudadera / hoodie"], ["chaqueta", "Chaqueta"], ["gorra", "Gorra"], ["bolso", "Bolso"],
  ["rinonera", "Riñonera"], ["mochila", "Mochila"], ["accesorio", "Accesorio (medias, cinturones…)"],
];
const TAGS: [ProductTag, string][] = [["nuevo", "Nuevo"], ["oferta", "Oferta"], ["mas-vendido", "Más vendido"]];

export function emptyProduct(): Product {
  return {
    id: uid("p_"), slug: "", name: "", reference: "", kind: "camiseta", gender: "unisex", categories: [], collections: [],
    description: "", features: [], materials: "", price: 0, colors: [], sizes: [], variants: [], images: [], tags: [],
    active: true, demo: false, soldCount: 0, createdAt: new Date().toISOString(),
  };
}

export function ProductForm({ initial, isNew }: { initial: Product; isNew?: boolean }) {
  const router = useRouter();
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const saveProduct = useShop((s) => s.saveProduct);
  const [p, setP] = useState<Product>(initial);
  const [featuresText, setFeaturesText] = useState(initial.features.join("\n"));
  const [sizesText, setSizesText] = useState(initial.sizes.join(", "));
  const [newColor, setNewColor] = useState<ProductColor>({ name: "", hex: "#000000" });
  const [errors, setErrors] = useState<string[]>([]);
  const [saved, setSaved] = useState(false);

  const set = <K extends keyof Product>(k: K, v: Product[K]) => setP((x) => ({ ...x, [k]: v }));
  const sizes = useMemo(() => sizesText.split(",").map((s) => s.trim()).filter(Boolean), [sizesText]);

  /** Variantes = colores × tallas. Conserva el inventario de las existentes. */
  const variants: Variant[] = useMemo(() => {
    const sz = sizes.length ? sizes : ["Única"];
    return p.colors.flatMap((c) =>
      sz.map((s) => {
        const prev = p.variants.find((v) => v.color === c.name && v.size === s);
        const ref = p.reference || "REF";
        return prev ?? { id: `${p.id}-${slugify(c.name)}-${slugify(s)}`, sku: `${ref}-${slugify(c.name).slice(0, 3).toUpperCase()}-${s}`, color: c.name, size: s, stock: 0 };
      })
    );
  }, [p.colors, p.variants, p.id, p.reference, sizes]);

  const setStock = (v: Variant, stock: number) => {
    const exists = p.variants.some((x) => x.id === v.id);
    set("variants", exists ? p.variants.map((x) => (x.id === v.id ? { ...x, stock } : x)) : [...p.variants, { ...v, stock }]);
  };

  const toggleArr = <T,>(arr: T[], v: T) => (arr.includes(v) ? arr.filter((x) => x !== v) : [...arr, v]);

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const slug = p.slug.trim() || slugify(p.name);
    const errs: string[] = [];
    if (p.name.trim().length < 2) errs.push("El nombre es obligatorio.");
    if (!p.reference.trim()) errs.push("La referencia es obligatoria.");
    if (products.some((x) => x.id !== p.id && x.reference.toLowerCase() === p.reference.trim().toLowerCase())) errs.push("Ya existe un producto con esa referencia.");
    if (products.some((x) => x.id !== p.id && x.slug === slug)) errs.push("Ya existe un producto con esa URL (slug).");
    if (!(p.price > 0)) errs.push("El precio debe ser mayor a 0.");
    if (p.compareAtPrice && p.compareAtPrice <= p.price) errs.push("El precio anterior debe ser mayor al precio actual (o déjalo vacío).");
    if (!p.colors.length) errs.push("Agrega al menos un color.");
    if (!p.categories.length) errs.push("Asigna al menos una categoría.");
    setErrors(errs);
    if (errs.length) return window.scrollTo({ top: 0, behavior: "smooth" });

    const final: Product = {
      ...p,
      name: p.name.trim(),
      brand: p.brand?.trim() || undefined,
      slug,
      reference: p.reference.trim().toUpperCase(),
      features: featuresText.split("\n").map((f) => f.trim()).filter(Boolean),
      sizes: sizes.length ? sizes : ["Única"],
      variants,
      // Marca OFERTA automáticamente según el descuento real
      tags: p.compareAtPrice && p.compareAtPrice > p.price ? Array.from(new Set([...p.tags, "oferta" as const])) : p.tags.filter((t) => t !== "oferta"),
    };
    saveProduct(final);
    setSaved(true);
    if (isNew) router.replace(`/admin/productos/${final.id}`);
    else setTimeout(() => setSaved(false), 2000);
  };

  const off = discountPercent(p);
  const tops = childrenOf(categories, null);

  return (
    <form onSubmit={submit} className="space-y-6" noValidate>
      {errors.length > 0 && (
        <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm text-red-700">
          <ul className="list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
        </div>
      )}
      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Información básica">
            <div className="grid gap-4 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label">Nombre *</label>
                <input className="input" value={p.name} onChange={(e) => set("name", e.target.value)} />
              </div>
              <div>
                <label className="label">Marca</label>
                <input className="input" list="brand-list" value={p.brand ?? ""} onChange={(e) => set("brand", e.target.value)} placeholder="KOVA" />
                <datalist id="brand-list">
                  {Array.from(new Set(["KOVA", ...allFolderBrands(), ...(products.map((x) => x.brand).filter(Boolean) as string[])])).map((b) => <option key={b} value={b} />)}
                </datalist>
              </div>
              <div>
                <label className="label">Referencia *</label>
                <input className="input font-mono" value={p.reference} onChange={(e) => set("reference", e.target.value)} placeholder="KV-TN-007" />
              </div>
              <div>
                <label className="label">URL (slug)</label>
                <input className="input" value={p.slug} onChange={(e) => set("slug", slugify(e.target.value))} placeholder={slugify(p.name) || "se-genera-del-nombre"} />
              </div>
              <div>
                <label className="label">Tipo de producto</label>
                <select className="input" value={p.kind} onChange={(e) => set("kind", e.target.value as ProductKind)}>
                  {KINDS.map(([v, l]) => <option key={v} value={v}>{l}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Género</label>
                <select className="input" value={p.gender} onChange={(e) => set("gender", e.target.value as Gender)}>
                  <option value="hombre">Hombre</option><option value="mujer">Mujer</option><option value="unisex">Unisex</option>
                </select>
              </div>
              <div className="sm:col-span-2">
                <label className="label">Descripción</label>
                <textarea className="input min-h-24" value={p.description} onChange={(e) => set("description", e.target.value)} />
              </div>
              <div>
                <label className="label">Características (una por línea)</label>
                <textarea className="input min-h-28" value={featuresText} onChange={(e) => setFeaturesText(e.target.value)} />
              </div>
              <div>
                <label className="label">Materiales</label>
                <textarea className="input min-h-28" value={p.materials} onChange={(e) => set("materials", e.target.value)} />
              </div>
            </div>
          </Panel>

          <Panel title="Fotografías">
            <p className="mb-3 text-xs text-neutral-500">
              Sube fotos desde diferentes ángulos (la primera es la principal). Recomendado: formato vertical 4:5, mínimo 1200 px. Mientras no haya fotos se muestra una imagen genérica.
            </p>
            <FolderPhotos reference={p.reference} brand={p.brand} hasPanelImages={p.images.length > 0} fromFolder={p.source === "carpeta"} />
            <ImageList value={p.images} onChange={(v) => set("images", v)} />
          </Panel>

          <Panel title="Colores, tallas e inventario por variante">
            <div className="space-y-4">
              <div>
                <label className="label">Colores *</label>
                <div className="flex flex-wrap gap-2">
                  {p.colors.map((c) => (
                    <span key={c.name} className="flex items-center gap-2 rounded-full border border-neutral-300 py-1 pl-1 pr-2 text-sm">
                      <span className="h-6 w-6 rounded-full border border-black/10" style={{ background: c.hex }} />
                      {c.name}
                      <button type="button" onClick={() => set("colors", p.colors.filter((x) => x.name !== c.name))} aria-label={`Quitar ${c.name}`}><X className="h-3.5 w-3.5" /></button>
                    </span>
                  ))}
                </div>
                <div className="mt-2 flex gap-2">
                  <input type="color" className="h-10 w-12 cursor-pointer rounded border border-neutral-300" value={newColor.hex} onChange={(e) => setNewColor({ ...newColor, hex: e.target.value })} aria-label="Tono del color" />
                  <input className="input flex-1" placeholder="Nombre del color (ej: Negro)" value={newColor.name} onChange={(e) => setNewColor({ ...newColor, name: e.target.value })} />
                  <button
                    type="button"
                    className="btn-outline px-4 py-2"
                    onClick={() => {
                      const n = newColor.name.trim();
                      if (!n || p.colors.some((c) => c.name.toLowerCase() === n.toLowerCase())) return;
                      set("colors", [...p.colors, { name: n, hex: newColor.hex }]);
                      setNewColor({ name: "", hex: "#000000" });
                    }}
                  >
                    <Plus className="h-4 w-4" /> Agregar
                  </button>
                </div>
              </div>
              <div>
                <label className="label">Tallas (separadas por coma)</label>
                <input className="input" value={sizesText} onChange={(e) => setSizesText(e.target.value)} placeholder="38, 39, 40, 41  ·  S, M, L, XL  ·  vacío = talla única" />
              </div>
              {variants.length > 0 && (
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead className="text-left text-xs uppercase text-neutral-500">
                      <tr><th className="py-2">Color</th><th>Talla</th><th>SKU</th><th className="w-28">Existencias</th></tr>
                    </thead>
                    <tbody className="divide-y divide-neutral-100">
                      {variants.map((v) => (
                        <tr key={v.id}>
                          <td className="py-1.5">{v.color}</td>
                          <td>{v.size}</td>
                          <td className="font-mono text-xs text-neutral-500">{v.sku}</td>
                          <td>
                            <input
                              type="number"
                              min={0}
                              className={`input py-1.5 ${v.stock === 0 ? "border-red-300" : ""}`}
                              value={v.stock}
                              onChange={(e) => setStock(v, Math.max(0, Math.floor(Number(e.target.value) || 0)))}
                              aria-label={`Existencias ${v.color} ${v.size}`}
                            />
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                  <p className="mt-2 text-xs text-neutral-500">Total: {variants.reduce((t, v) => t + v.stock, 0)} unidades.</p>
                </div>
              )}
            </div>
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Publicación">
            <div className="space-y-3">
              <Toggle checked={p.active} onChange={(v) => set("active", v)} label="Activo (visible en la tienda)" />
              <Toggle checked={p.demo} onChange={(v) => set("demo", v)} label="Producto de demostración" />
            </div>
            <button type="submit" className="btn-primary mt-5 w-full"><Save className="h-4 w-4" /> {saved ? "Guardado ✓" : isNew ? "Crear producto" : "Guardar cambios"}</button>
          </Panel>

          <Panel title="Precio">
            <div className="space-y-3">
              <div>
                <label className="label">Precio de venta (COP) *</label>
                <input className="input" inputMode="numeric" value={p.price || ""} onChange={(e) => set("price", Number(e.target.value.replace(/\D/g, "")))} />
              </div>
              <div>
                <label className="label">Precio anterior (para descuento)</label>
                <input className="input" inputMode="numeric" value={p.compareAtPrice ?? ""} onChange={(e) => { const v = Number(e.target.value.replace(/\D/g, "")); set("compareAtPrice", v || undefined); }} />
                {off > 0 && <p className="mt-1 text-xs text-green-700">Descuento: {off}% · Ahorro {formatCOP(p.compareAtPrice! - p.price)}</p>}
              </div>
            </div>
          </Panel>

          <Panel title="Categorías *">
            <div className="max-h-80 space-y-3 overflow-y-auto pr-1">
              {tops.map((t) => (
                <div key={t.id}>
                  <label className="flex items-center gap-2 text-sm font-semibold">
                    <input type="checkbox" checked={p.categories.includes(t.id)} onChange={() => set("categories", toggleArr(p.categories, t.id))} className="accent-black" />
                    {t.name}
                  </label>
                  <div className="ml-6 mt-1 grid grid-cols-2 gap-1">
                    {childrenOf(categories, t.id).map((c) => (
                      <label key={c.id} className="flex items-center gap-2 text-xs">
                        <input type="checkbox" checked={p.categories.includes(c.id)} onChange={() => set("categories", toggleArr(p.categories, c.id))} className="accent-black" />
                        {c.name}
                      </label>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </Panel>

          <Panel title="Colecciones y etiquetas">
            <p className="label">Colecciones (página principal)</p>
            <div className="mb-4 grid grid-cols-2 gap-1">
              {COLLECTIONS.map((c) => (
                <label key={c.slug} className="flex items-center gap-2 text-xs">
                  <input type="checkbox" checked={p.collections.includes(c.slug)} onChange={() => set("collections", toggleArr(p.collections, c.slug))} className="accent-black" />
                  {c.name}
                </label>
              ))}
            </div>
            <p className="label">Etiquetas</p>
            <div className="flex flex-wrap gap-3">
              {TAGS.filter(([t]) => t !== "oferta").map(([t, l]) => (
                <label key={t} className="flex items-center gap-2 text-sm">
                  <input type="checkbox" checked={p.tags.includes(t)} onChange={() => set("tags", toggleArr(p.tags, t))} className="accent-black" />
                  {l}
                </label>
              ))}
            </div>
            <p className="mt-2 text-xs text-neutral-500">La etiqueta OFERTA se asigna sola cuando hay precio anterior.</p>
          </Panel>

          {!isNew && (
            <button
              type="button"
              onClick={() => {
                if (!confirm(`¿Eliminar "${p.name}"?`)) return;
                useShop.getState().deleteProduct(p.id);
                router.replace("/admin/productos");
              }}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-red-200 py-2.5 text-sm text-red-600 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4" /> Eliminar producto
            </button>
          )}
        </div>
      </div>
    </form>
  );
}

/** Muestra las fotos encontradas en public/productos/<MARCA>/<VERSIÓN>/. */
function FolderPhotos({ reference, brand, hasPanelImages, fromFolder }: { reference: string; brand?: string; hasPanelImages: boolean; fromFolder: boolean }) {
  const entry = reference.trim() ? folderEntry(reference) : undefined;
  const folder = `public/productos/${entry?.folder ?? `${brand?.trim() || "<MARCA>"}/<VERSIÓN>`}/`;
  return (
    <div className={`mb-4 rounded-lg border p-3 text-xs ${entry ? "border-green-200 bg-green-50" : "border-neutral-200 bg-neutral-50"}`}>
      <p className="font-semibold">Carpeta de fotos: <code className="font-mono">{folder}</code></p>
      {fromFolder && (
        <p className="mt-1 rounded bg-amber-50 p-2 text-amber-900">
          Este producto se crea desde <code className="font-mono">{folder}producto.json</code>. Precio, tallas y textos se editan en ese
          archivo: los cambios hechos aquí se reemplazan cuando el archivo cambia. El inventario sí se puede ajustar desde el panel.
        </p>
      )}
      {entry ? (
        <>
          <p className="mt-1 text-green-800">
            {entry.images.length} fotos encontradas.{hasPanelImages ? " Las fotos subidas abajo tienen prioridad; bórralas para usar las de la carpeta." : " Se están usando en la tienda."}
          </p>
          <div className="mt-2 flex gap-2 overflow-x-auto">
            {entry.images.map((src) => (
              // eslint-disable-next-line @next/next/no-img-element
              <img key={src} src={src} alt="" className="h-20 w-16 shrink-0 rounded object-cover" />
            ))}
          </div>
        </>
      ) : (
        <p className="mt-1 text-neutral-600">
          No hay fotos para esta referencia. Crea la carpeta de la versión, copia las fotos con el color en el nombre (ej. NEGRO 1.jpg) y en su producto.json escribe esta misma referencia.
        </p>
      )}
    </div>
  );
}
