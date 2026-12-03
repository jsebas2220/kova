import type { Category, ProductKind } from "../types";

// Árbol de categorías inicial (sección 6 del requerimiento).
// El id es único global (padre-hijo); el slug es el segmento de la URL.
type Def = [slug: string, name: string, kind?: ProductKind];

const tree: { slug: string; name: string; kind?: ProductKind; children: Def[] }[] = [
  {
    slug: "hombre",
    name: "Hombre",
    kind: "tenis",
    children: [
      ["tenis", "Tenis", "tenis"],
      ["calzado-casual", "Calzado casual", "tenis"],
      ["camisetas", "Camisetas", "camiseta"],
      ["camisas", "Camisas", "camiseta"],
      ["pantalones", "Pantalones", "pantalon"],
      ["joggers", "Joggers", "pantalon"],
      ["bermudas", "Bermudas", "pantalon"],
      ["sudaderas", "Sudaderas", "sudadera"],
      ["chaquetas", "Chaquetas", "chaqueta"],
      ["gorras", "Gorras", "gorra"],
      ["bolsos", "Bolsos", "bolso"],
      ["rinoneras", "Riñoneras", "rinonera"],
      ["mochilas", "Mochilas", "mochila"],
      ["accesorios", "Accesorios", "accesorio"],
    ],
  },
  {
    slug: "mujer",
    name: "Mujer",
    kind: "sudadera",
    children: [
      ["tenis", "Tenis", "tenis"],
      ["calzado-casual", "Calzado casual", "tenis"],
      ["camisetas", "Camisetas", "camiseta"],
      ["blusas", "Blusas", "camiseta"],
      ["pantalones", "Pantalones", "pantalon"],
      ["leggings", "Leggings", "pantalon"],
      ["joggers", "Joggers", "pantalon"],
      ["bermudas", "Bermudas", "pantalon"],
      ["sudaderas", "Sudaderas", "sudadera"],
      ["chaquetas", "Chaquetas", "chaqueta"],
      ["gorras", "Gorras", "gorra"],
      ["bolsos", "Bolsos", "bolso"],
      ["rinoneras", "Riñoneras", "rinonera"],
      ["mochilas", "Mochilas", "mochila"],
      ["accesorios", "Accesorios", "accesorio"],
    ],
  },
  {
    slug: "calzado",
    name: "Calzado",
    kind: "tenis",
    children: [
      ["deportivo", "Deportivo", "tenis"],
      ["urbano", "Urbano", "tenis"],
      ["casual", "Casual", "tenis"],
      ["running", "Running", "tenis"],
      ["lifestyle", "Lifestyle", "tenis"],
    ],
  },
  {
    slug: "ropa",
    name: "Ropa",
    kind: "camiseta",
    children: [
      ["camisetas", "Camisetas", "camiseta"],
      ["pantalones", "Pantalones", "pantalon"],
      ["sudaderas", "Sudaderas", "sudadera"],
      ["chaquetas", "Chaquetas", "chaqueta"],
    ],
  },
  {
    slug: "accesorios",
    name: "Accesorios",
    kind: "accesorio",
    children: [
      ["gorras", "Gorras", "gorra"],
      ["bolsos", "Bolsos", "bolso"],
      ["rinoneras", "Riñoneras", "rinonera"],
      ["mochilas", "Mochilas", "mochila"],
      ["medias", "Medias", "accesorio"],
      ["cinturones", "Cinturones", "accesorio"],
      ["accesorios-de-moda", "Accesorios de moda", "accesorio"],
    ],
  },
];

// Tarjetas de categorías de la página principal (sección 5.4), en orden.
const homeCards = [
  "calzado",
  "ropa-camisetas",
  "ropa-pantalones",
  "ropa-sudaderas",
  "ropa-chaquetas",
  "accesorios-gorras",
  "accesorios-bolsos",
  "accesorios-rinoneras",
  "accesorios-mochilas",
  "accesorios",
];

export function seedCategories(): Category[] {
  const out: Category[] = [];
  tree.forEach((top, i) => {
    out.push({
      id: top.slug,
      slug: top.slug,
      name: top.name,
      parentId: null,
      order: i,
      kind: top.kind,
      showInHome: homeCards.includes(top.slug),
    });
    top.children.forEach(([slug, name, kind], j) => {
      const id = `${top.slug}-${slug}`;
      out.push({
        id,
        slug,
        name,
        parentId: top.slug,
        order: j,
        kind,
        showInHome: homeCards.includes(id),
      });
    });
  });
  return out;
}

export const HOME_CATEGORY_ORDER = homeCards;
