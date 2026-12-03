import manifest from "./generated/product-images.json";
import type { Gender, Product, ProductColor, ProductKind } from "./types";

// Catálogo por carpetas: public/productos/<MARCA>/<VERSIÓN>/ (ver scripts/sync-images.mjs).
export type FolderProduct = {
  slug: string;
  name: string;
  kind: ProductKind;
  gender: Gender;
  categories: string[];
  collections: string[];
  description: string;
  features: string[];
  materials: string;
  price: number;
  compareAtPrice?: number;
  sizes: string[];
  stock: number;
  createdAt: string;
};
export type FolderEntry = {
  brand: string;
  /** Carpeta original, relativa a public/productos */
  folder: string;
  /** Fotos optimizadas (4:5) en public/productos-web */
  images: string[];
  colors: ProductColor[];
  /** null = la carpeta existe pero aún no se publica (falta precio, publicado=false...) */
  product: FolderProduct | null;
};
export const FOLDERS = manifest as unknown as Record<string, FolderEntry>;

export const folderEntry = (reference: string): FolderEntry | undefined =>
  FOLDERS[reference.trim().toUpperCase()];

/**
 * Fotos del producto. Prioridad:
 * 1) fotos cargadas desde el panel administrativo,
 * 2) fotos de la carpeta public/productos/<MARCA>/<VERSIÓN>/ (ya optimizadas),
 * 3) vacío → se muestra la imagen genérica.
 */
export function imagesOf(p: Pick<Product, "images" | "reference">): string[] {
  if (p.images.length) return p.images;
  return folderEntry(p.reference)?.images ?? [];
}

/** Marca del producto: la escrita en el panel o, si no, el nombre de su carpeta. Por defecto KOVA. */
export function brandOf(p: Pick<Product, "brand" | "reference">): string {
  const b = p.brand?.trim();
  if (b) return b;
  return folderEntry(p.reference)?.brand || "KOVA";
}

export function allFolderBrands(): string[] {
  return Array.from(new Set(Object.values(FOLDERS).map((e) => e.brand))).sort();
}
