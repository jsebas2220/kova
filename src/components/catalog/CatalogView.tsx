"use client";

import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { ChevronRight, SlidersHorizontal, X } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import {
  COLLECTIONS,
  SORTS,
  categoryFromPath,
  categoryPath,
  childrenOf,
  filterProducts,
  type Filters,
  type SortValue,
} from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { ProductCard } from "../product/ProductCard";
import { brandOf } from "@/lib/product-media";

const list = (v: string | null) => (v ? v.split(",").filter(Boolean) : []);

export function CatalogView({ slugs }: { slugs: string[] }) {
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const sp = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  const isOffers = slugs.length === 1 && slugs[0] === "ofertas";
  const category = !isOffers && slugs.length ? categoryFromPath(categories, slugs) : undefined;
  const notFound = slugs.length > 0 && !isOffers && !category;

  const filters: Filters = {
    q: sp.get("q") ?? undefined,
    categoryId: category?.id,
    ofertas: isOffers,
    collection: sp.get("coleccion") ?? undefined,
    gender: list(sp.get("genero")),
    group: list(sp.get("grupo")),
    sizes: list(sp.get("talla")),
    colors: list(sp.get("color")),
    brands: list(sp.get("marca")),
    minPrice: sp.get("min") ? Number(sp.get("min")) : undefined,
    maxPrice: sp.get("max") ? Number(sp.get("max")) : undefined,
    available: sp.get("disponible") === "1",
    discount: sp.get("descuento") === "1",
    isNew: sp.get("nuevo") === "1",
    sort: (sp.get("orden") as SortValue) || "recientes",
  };

  // Catálogo pequeño: filtrar en cada render es instantáneo
  const results = filterProducts(products, categories, filters);

  // Opciones de filtro calculadas sobre la categoría actual (sin filtros de atributos)
  const base = filterProducts(products, categories, {
    categoryId: category?.id, ofertas: isOffers, q: filters.q, collection: filters.collection,
  });
  const sizeRank = ["XS", "S", "M", "L", "XL", "Única"];
  const sizeOptions = Array.from(new Set(base.flatMap((p) => p.sizes))).sort((a, b) => {
    const na = Number(a), nb = Number(b);
    if (!isNaN(na) && !isNaN(nb)) return na - nb;
    return (sizeRank.indexOf(a) + 100) % 100 - (sizeRank.indexOf(b) + 100) % 100 || a.localeCompare(b);
  });
  const brandOptions = Array.from(new Set(base.map((p) => brandOf(p)))).sort();
  const colorOptions = Array.from(new Map(base.flatMap((p) => p.colors).map((c) => [c.name, c])).values());

  const setParam = (key: string, value: string | null) => {
    const next = new URLSearchParams(sp.toString());
    if (value === null || value === "") next.delete(key);
    else next.set(key, value);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };
  const toggleIn = (key: string, value: string) => {
    const cur = list(sp.get(key));
    setParam(key, (cur.includes(value) ? cur.filter((x) => x !== value) : [...cur, value]).join(","));
  };
  const clearAll = () => {
    const next = new URLSearchParams();
    if (sp.get("q")) next.set("q", sp.get("q")!);
    router.replace(`${pathname}${next.toString() ? `?${next}` : ""}`, { scroll: false });
  };

  const collectionName = COLLECTIONS.find((c) => c.slug === filters.collection)?.name;
  const title = isOffers
    ? "Ofertas"
    : category
      ? category.parentId
        ? `${categories.find((c) => c.id === category.parentId)?.name} · ${category.name}`
        : category.name
      : filters.q
        ? `Resultados para “${filters.q}”`
        : collectionName ?? "Todos los productos";

  const subcats = category ? childrenOf(categories, category.id) : !slugs.length ? childrenOf(categories, null) : [];
  const activeCount =
    (filters.gender?.length ?? 0) + (filters.group?.length ?? 0) + (filters.sizes?.length ?? 0) + (filters.colors?.length ?? 0) + (filters.brands?.length ?? 0) +
    (filters.minPrice != null || filters.maxPrice != null ? 1 : 0) + (filters.available ? 1 : 0) + (filters.discount ? 1 : 0) + (filters.isNew ? 1 : 0);

  if (notFound) {
    return (
      <div className="container-k py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase">Categoría no encontrada</h1>
        <Link href="/tienda" className="btn-primary mt-6">Ver todos los productos</Link>
      </div>
    );
  }

  const panel = (
    <div className="space-y-7">
      {!category?.parentId && (
        <FilterGroup title="Género">
          {[["hombre", "Hombre"], ["mujer", "Mujer"]].map(([v, l]) => (
            <Check key={v} label={l} checked={filters.gender!.includes(v)} onChange={() => toggleIn("genero", v)} />
          ))}
        </FilterGroup>
      )}
      {!category && (
        <FilterGroup title="Tipo">
          {[["calzado", "Calzado"], ["ropa", "Ropa"], ["accesorios", "Accesorios"]].map(([v, l]) => (
            <Check key={v} label={l} checked={filters.group!.includes(v)} onChange={() => toggleIn("grupo", v)} />
          ))}
        </FilterGroup>
      )}
      {brandOptions.length > 1 && (
        <FilterGroup title="Marca">
          {brandOptions.map((b) => (
            <Check key={b} label={b} checked={filters.brands!.includes(b)} onChange={() => toggleIn("marca", b)} />
          ))}
        </FilterGroup>
      )}
      {sizeOptions.length > 0 && (
        <FilterGroup title="Talla">
          <div className="grid grid-cols-4 gap-2">
            {sizeOptions.map((s) => (
              <button
                key={s}
                onClick={() => toggleIn("talla", s)}
                aria-pressed={filters.sizes!.includes(s)}
                className={`rounded-md border py-2 text-xs ${filters.sizes!.includes(s) ? "border-black bg-black text-white" : "border-neutral-300 hover:border-black"}`}
              >
                {s}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}
      {colorOptions.length > 0 && (
        <FilterGroup title="Color">
          <div className="grid grid-cols-2 gap-2">
            {colorOptions.map((c) => (
              <button
                key={c.name}
                onClick={() => toggleIn("color", c.name)}
                aria-pressed={filters.colors!.includes(c.name)}
                className={`flex items-center gap-2 rounded-md border px-2 py-1.5 text-xs ${filters.colors!.includes(c.name) ? "border-black" : "border-transparent hover:border-neutral-300"}`}
              >
                <span className="h-5 w-5 rounded-full border border-black/15" style={{ background: c.hex }} />
                {c.name}
              </button>
            ))}
          </div>
        </FilterGroup>
      )}
      <FilterGroup title="Precio">
        <PriceFilter
          min={filters.minPrice}
          max={filters.maxPrice}
          onApply={(min, max) => {
            const next = new URLSearchParams(sp.toString());
            if (min) next.set("min", String(min)); else next.delete("min");
            if (max) next.set("max", String(max)); else next.delete("max");
            router.replace(`${pathname}?${next}`, { scroll: false });
          }}
        />
      </FilterGroup>
      <FilterGroup title="Más filtros">
        <Check label="Solo disponibles" checked={!!filters.available} onChange={() => setParam("disponible", filters.available ? null : "1")} />
        {!isOffers && <Check label="Con descuento" checked={!!filters.discount} onChange={() => setParam("descuento", filters.discount ? null : "1")} />}
        <Check label="Novedades" checked={!!filters.isNew} onChange={() => setParam("nuevo", filters.isNew ? null : "1")} />
      </FilterGroup>
      {activeCount > 0 && (
        <button onClick={clearAll} className="text-sm font-semibold underline underline-offset-4">
          Limpiar filtros ({activeCount})
        </button>
      )}
    </div>
  );

  return (
    <div className="container-k py-8">
      <nav aria-label="Ruta" className="mb-3 flex flex-wrap items-center gap-1 text-xs text-neutral-500">
        <Link href="/" className="hover:text-black">Inicio</Link>
        <ChevronRight className="h-3 w-3" />
        <Link href="/tienda" className="hover:text-black">Tienda</Link>
        {category?.parentId && (() => {
          const parent = categories.find((c) => c.id === category.parentId)!;
          return (
            <>
              <ChevronRight className="h-3 w-3" />
              <Link href={categoryPath(categories, parent)} className="hover:text-black">{parent.name}</Link>
            </>
          );
        })()}
        {(category || isOffers) && (
          <>
            <ChevronRight className="h-3 w-3" />
            <span className="text-black">{isOffers ? "Ofertas" : category!.name}</span>
          </>
        )}
      </nav>

      <div className="flex flex-wrap items-end justify-between gap-4">
        <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">
          {title} <span className="align-middle text-lg font-medium text-neutral-400">({results.length})</span>
        </h1>
        <div className="flex items-center gap-2">
          <button onClick={() => setOpen(true)} className="btn-outline px-4 py-2 lg:hidden">
            <SlidersHorizontal className="h-4 w-4" /> Filtros {activeCount ? `(${activeCount})` : ""}
          </button>
          <label className="flex items-center gap-2 text-sm">
            <span className="hidden text-neutral-500 sm:inline">Ordenar por</span>
            <select
              value={filters.sort}
              onChange={(e) => setParam("orden", e.target.value === "recientes" ? null : e.target.value)}
              className="rounded-full border border-neutral-300 bg-white px-3 py-2 text-sm"
              aria-label="Ordenar productos"
            >
              {SORTS.map((s) => (
                <option key={s.value} value={s.value}>{s.label}</option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {subcats.length > 0 && (
        <div className="no-scrollbar mt-5 flex gap-2 overflow-x-auto pb-1">
          {subcats.map((c) => (
            <Link key={c.id} href={categoryPath(categories, c)} className="shrink-0 rounded-full border border-neutral-300 px-4 py-2 text-sm hover:border-black">
              {c.name}
            </Link>
          ))}
        </div>
      )}

      <div className="mt-8 grid gap-10 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block" aria-label="Filtros">{panel}</aside>
        <div>
          {results.length === 0 ? (
            <div className="rounded-xl bg-kova-sand p-12 text-center">
              <p className="font-display text-2xl font-bold uppercase">No encontramos productos</p>
              <p className="mt-2 text-sm text-neutral-600">Prueba con otros filtros o términos de búsqueda.</p>
              {activeCount > 0 && <button onClick={clearAll} className="btn-primary mt-5">Limpiar filtros</button>}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3">
              {results.map((p, i) => (
                <ProductCard key={p.id} product={p} priority={i < 3} />
              ))}
            </div>
          )}
        </div>
      </div>

      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden" role="dialog" aria-modal="true" aria-label="Filtros">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <div className="absolute inset-x-0 bottom-0 flex max-h-[88vh] flex-col rounded-t-2xl bg-white">
            <div className="flex items-center justify-between border-b border-neutral-200 p-4">
              <p className="font-display text-xl font-bold uppercase">Filtros</p>
              <button onClick={() => setOpen(false)} aria-label="Cerrar filtros"><X className="h-5 w-5" /></button>
            </div>
            <div className="overflow-y-auto p-5">{panel}</div>
            <div className="border-t border-neutral-200 p-4">
              <button onClick={() => setOpen(false)} className="btn-primary w-full">Ver {results.length} productos</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <fieldset>
      <legend className="mb-3 text-xs font-bold uppercase tracking-[0.15em]">{title}</legend>
      <div className="space-y-2">{children}</div>
    </fieldset>
  );
}

function Check({ label, checked, onChange }: { label: string; checked: boolean; onChange: () => void }) {
  return (
    <label className="flex cursor-pointer items-center gap-2.5 text-sm">
      <input type="checkbox" checked={checked} onChange={onChange} className="h-4 w-4 accent-black" />
      {label}
    </label>
  );
}

function PriceFilter({ min, max, onApply }: { min?: number; max?: number; onApply: (min?: number, max?: number) => void }) {
  const [a, setA] = useState(min ? String(min) : "");
  const [b, setB] = useState(max ? String(max) : "");
  const presets: [string, number | undefined, number | undefined][] = [
    [`Hasta ${formatCOP(80000)}`, undefined, 80000],
    [`${formatCOP(80000)} - ${formatCOP(150000)}`, 80000, 150000],
    [`Más de ${formatCOP(150000)}`, 150000, undefined],
  ];
  return (
    <div className="space-y-2">
      {presets.map(([l, x, y]) => (
        <button
          key={l}
          onClick={() => { setA(x ? String(x) : ""); setB(y ? String(y) : ""); onApply(x, y); }}
          className={`block text-left text-sm hover:underline ${min === x && max === y ? "font-bold" : ""}`}
        >
          {l}
        </button>
      ))}
      <form
        className="flex items-center gap-2 pt-1"
        onSubmit={(e) => { e.preventDefault(); onApply(a ? Number(a) : undefined, b ? Number(b) : undefined); }}
      >
        <input value={a} onChange={(e) => setA(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Mín" className="input py-1.5" aria-label="Precio mínimo" />
        <input value={b} onChange={(e) => setB(e.target.value.replace(/\D/g, ""))} inputMode="numeric" placeholder="Máx" className="input py-1.5" aria-label="Precio máximo" />
        <button className="rounded-md bg-black px-3 py-1.5 text-xs font-semibold text-white">OK</button>
      </form>
    </div>
  );
}
