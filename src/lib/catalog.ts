import type { Category, Product, ShippingRate } from "./types";
import { discountPercent, totalStock } from "./format";
import { sameText } from "./colombia";
import { brandOf } from "./product-media";

export const COLLECTIONS: { slug: string; name: string }[] = [
  { slug: "nueva", name: "Nueva colección" },
  { slug: "mas-vendidos", name: "Más vendidos" },
  { slug: "tendencias", name: "Tendencias" },
  { slug: "urbana", name: "Moda urbana" },
  { slug: "deportiva", name: "Colección deportiva" },
  { slug: "recomendados", name: "Productos recomendados" },
  { slug: "ofertas", name: "Ofertas especiales" },
];

export const SORTS = [
  { value: "recientes", label: "Más recientes" },
  { value: "vendidos", label: "Más vendidos" },
  { value: "precio-asc", label: "Menor precio" },
  { value: "precio-desc", label: "Mayor precio" },
  { value: "descuento", label: "Mayor descuento" },
] as const;
export type SortValue = (typeof SORTS)[number]["value"];

/** Tipos que exigen seleccionar talla y color antes de agregar al carrito. */
export const requiresSize = (p: Product) => p.sizes.length > 1 || p.sizes[0] !== "Única";

export function childrenOf(categories: Category[], parentId: string | null) {
  return categories.filter((c) => c.parentId === parentId).sort((a, b) => a.order - b.order);
}

export function descendantIds(categories: Category[], id: string): string[] {
  const kids = categories.filter((c) => c.parentId === id);
  return [id, ...kids.flatMap((k) => descendantIds(categories, k.id))];
}

/** Ruta pública de una categoría: /tienda/padre/hijo */
export function categoryPath(categories: Category[], cat: Category): string {
  const parts: string[] = [];
  let cur: Category | undefined = cat;
  while (cur) {
    parts.unshift(cur.slug);
    cur = cur.parentId ? categories.find((c) => c.id === cur!.parentId) : undefined;
  }
  return "/tienda/" + parts.join("/");
}

export function categoryFromPath(categories: Category[], slugs: string[]): Category | undefined {
  let parent: string | null = null;
  let found: Category | undefined;
  for (const s of slugs) {
    found = categories.find((c) => c.parentId === parent && c.slug === s);
    if (!found) return undefined;
    parent = found.id;
  }
  return found;
}

export interface Filters {
  q?: string;
  categoryId?: string;
  ofertas?: boolean;
  collection?: string;
  gender?: string[]; // hombre | mujer
  group?: string[]; // calzado | ropa | accesorios
  sizes?: string[];
  colors?: string[];
  brands?: string[];
  minPrice?: number;
  maxPrice?: number;
  available?: boolean;
  discount?: boolean;
  isNew?: boolean;
  sort?: SortValue;
}

const norm = (s: string) =>
  s.normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();

export function filterProducts(products: Product[], categories: Category[], f: Filters) {
  let list = products.filter((p) => p.active);

  if (f.categoryId) {
    const ids = new Set(descendantIds(categories, f.categoryId));
    list = list.filter((p) => p.categories.some((c) => ids.has(c)));
  }
  if (f.ofertas) list = list.filter((p) => discountPercent(p) > 0);
  if (f.collection) {
    list =
      f.collection === "ofertas"
        ? list.filter((p) => discountPercent(p) > 0 || p.collections.includes("ofertas"))
        : list.filter((p) => p.collections.includes(f.collection!));
  }
  if (f.q?.trim()) {
    const terms = norm(f.q.trim()).split(/\s+/);
    list = list.filter((p) => {
      const catNames = p.categories
        .map((id) => categories.find((c) => c.id === id)?.name ?? "")
        .join(" ");
      const hay = norm(`${p.name} ${brandOf(p)} ${p.reference} ${p.kind} ${p.gender} ${catNames}`);
      return terms.every((t) => hay.includes(t));
    });
  }
  if (f.gender?.length) {
    list = list.filter((p) =>
      f.gender!.some((g) => p.gender === g || p.gender === "unisex")
    );
  }
  if (f.group?.length) {
    list = list.filter((p) =>
      f.group!.some((g) => descendantIds(categories, g).some((id) => p.categories.includes(id)) ||
        (g === "calzado" && p.kind === "tenis") ||
        (g === "ropa" && ["camiseta", "pantalon", "sudadera", "chaqueta"].includes(p.kind)) ||
        (g === "accesorios" && ["gorra", "bolso", "rinonera", "mochila", "accesorio"].includes(p.kind)))
    );
  }
  if (f.sizes?.length) {
    list = list.filter((p) =>
      p.variants.some((v) => f.sizes!.includes(v.size) && v.stock > 0)
    );
  }
  if (f.colors?.length) {
    list = list.filter((p) => p.colors.some((c) => f.colors!.includes(c.name)));
  }
  if (f.brands?.length) list = list.filter((p) => f.brands!.includes(brandOf(p)));
  if (f.minPrice != null) list = list.filter((p) => p.price >= f.minPrice!);
  if (f.maxPrice != null) list = list.filter((p) => p.price <= f.maxPrice!);
  if (f.available) list = list.filter((p) => totalStock(p) > 0);
  if (f.discount) list = list.filter((p) => discountPercent(p) > 0);
  if (f.isNew) list = list.filter((p) => p.tags.includes("nuevo"));

  return sortProducts(list, f.sort ?? "recientes");
}

export function sortProducts(list: Product[], sort: SortValue) {
  const l = [...list];
  switch (sort) {
    case "vendidos":
      return l.sort((a, b) => b.soldCount - a.soldCount);
    case "precio-asc":
      return l.sort((a, b) => a.price - b.price);
    case "precio-desc":
      return l.sort((a, b) => b.price - a.price);
    case "descuento":
      return l.sort((a, b) => discountPercent(b) - discountPercent(a));
    default:
      return l.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
  }
}

export function relatedProducts(products: Product[], p: Product, n = 4) {
  return products
    .filter((x) => x.active && x.id !== p.id)
    .map((x) => ({
      x,
      score:
        (x.kind === p.kind ? 3 : 0) +
        (x.gender === p.gender || x.gender === "unisex" ? 1 : 0) +
        x.collections.filter((c) => p.collections.includes(c)).length,
    }))
    .sort((a, b) => b.score - a.score || b.x.soldCount - a.x.soldCount)
    .slice(0, n)
    .map((r) => r.x);
}

/** Tarifa aplicable: primero ciudad exacta, luego departamento completo. null = por confirmar. */
export function findShippingRate(rates: ShippingRate[], department: string, city: string) {
  const active = rates.filter((r) => r.active && sameText(r.department, department));
  return (
    active.find((r) => r.city && sameText(r.city, city)) ??
    active.find((r) => !r.city) ??
    null
  );
}
