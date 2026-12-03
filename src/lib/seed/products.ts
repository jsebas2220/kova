import type { Gender, Product, ProductColor, ProductKind, ProductTag } from "../types";
import { slugify } from "../format";
import { FOLDERS } from "../product-media";

// CATÁLOGO DE DEMOSTRACIÓN (sección 19).
// Todos los productos tienen demo: true y se muestran con la etiqueta "DEMO".
// Precios, nombres e inventarios son ficticios: reemplazar por los productos reales
// desde el panel administrativo (Admin > Productos).

const C: Record<string, ProductColor> = {
  negro: { name: "Negro", hex: "#111111" },
  blanco: { name: "Blanco", hex: "#F4F4F2" },
  gris: { name: "Gris", hex: "#8A8D91" },
  beige: { name: "Beige", hex: "#D8C7A8" },
  dorado: { name: "Dorado", hex: "#CDAA73" },
  azul: { name: "Azul marino", hex: "#1F2A44" },
  verde: { name: "Verde oliva", hex: "#5B6347" },
  vino: { name: "Vino", hex: "#6B1F2A" },
  rosa: { name: "Rosa palo", hex: "#E3B9B4" },
  cafe: { name: "Café", hex: "#6F4E37" },
};

const SIZES = {
  tenisH: ["38", "39", "40", "41", "42", "43"],
  tenisM: ["35", "36", "37", "38", "39", "40"],
  tenisU: ["36", "37", "38", "39", "40", "41", "42"],
  ropa: ["S", "M", "L", "XL"],
  ropaM: ["XS", "S", "M", "L"],
  pantalon: ["28", "30", "32", "34", "36"],
  pantalonM: ["6", "8", "10", "12", "14"],
  unica: ["Única"],
};

interface Def {
  name: string;
  kind: ProductKind;
  gender: Gender;
  price: number;
  compareAt?: number;
  colors: ProductColor[];
  sizes: string[];
  extra: string[]; // categorías adicionales (ids)
  collections: string[];
  tags?: ProductTag[];
  desc: string;
  features: string[];
  materials: string;
  sold: number;
}

const genderCats = (g: Gender, sub: string) =>
  g === "unisex" ? [`hombre-${sub}`, `mujer-${sub}`] : [`${g}-${sub}`];

const kindCats: Record<ProductKind, (g: Gender) => string[]> = {
  tenis: (g) => genderCats(g, "tenis"),
  camiseta: (g) => [...genderCats(g, "camisetas"), "ropa-camisetas"],
  pantalon: (g) => [...genderCats(g, "pantalones"), "ropa-pantalones"],
  sudadera: (g) => [...genderCats(g, "sudaderas"), "ropa-sudaderas"],
  chaqueta: (g) => [...genderCats(g, "chaquetas"), "ropa-chaquetas"],
  gorra: (g) => [...genderCats(g, "gorras"), "accesorios-gorras"],
  bolso: (g) => [...genderCats(g, "bolsos"), "accesorios-bolsos"],
  rinonera: (g) => [...genderCats(g, "rinoneras"), "accesorios-rinoneras"],
  mochila: (g) => [...genderCats(g, "mochilas"), "accesorios-mochilas"],
  accesorio: (g) => genderCats(g, "accesorios"),
};

const refPrefix: Record<ProductKind, string> = {
  tenis: "TN",
  camiseta: "CM",
  pantalon: "PT",
  sudadera: "SD",
  chaqueta: "CH",
  gorra: "GR",
  bolso: "BL",
  rinonera: "RN",
  mochila: "MC",
  accesorio: "AC",
};

const defs: Def[] = [
  // ---------- TENIS (6) ----------
  {
    name: "Stride Runner", kind: "tenis", gender: "hombre", price: 249900, compareAt: 289900,
    colors: [C.negro, C.blanco, C.gris], sizes: SIZES.tenisH,
    extra: ["calzado-running", "calzado-deportivo"], collections: ["deportiva", "mas-vendidos"],
    tags: ["oferta", "mas-vendido"], sold: 128,
    desc: "Tenis de running con amortiguación ligera y suela de alta tracción para entrenar o caminar la ciudad todo el día.",
    features: ["Entresuela con amortiguación", "Capellada en malla transpirable", "Suela de caucho antideslizante", "Plantilla removible"],
    materials: "Capellada textil, entresuela EVA, suela de caucho.",
  },
  {
    name: "Urban Low", kind: "tenis", gender: "unisex", price: 219900,
    colors: [C.blanco, C.negro], sizes: SIZES.tenisU,
    extra: ["calzado-urbano", "calzado-lifestyle"], collections: ["nueva", "urbana", "tendencias"],
    tags: ["nuevo"], sold: 64,
    desc: "Silueta baja de inspiración urbana, limpia y versátil para combinar con cualquier outfit.",
    features: ["Perfil bajo", "Cuello acolchado", "Suela vulcanizada", "Cordones planos"],
    materials: "Capellada sintética tipo cuero, suela de caucho.",
  },
  {
    name: "Street Court", kind: "tenis", gender: "hombre", price: 229900,
    colors: [C.blanco, C.azul], sizes: SIZES.tenisH,
    extra: ["calzado-urbano", "hombre-calzado-casual", "calzado-casual"], collections: ["urbana", "recomendados"],
    sold: 41,
    desc: "Tenis de corte clásico con detalles en contraste, pensados para el día a día.",
    features: ["Diseño clásico de cancha", "Forro interno suave", "Suela de goma"],
    materials: "Capellada sintética, forro textil, suela de goma.",
  },
  {
    name: "Pulse Trainer", kind: "tenis", gender: "mujer", price: 239900, compareAt: 269900,
    colors: [C.rosa, C.blanco, C.negro], sizes: SIZES.tenisM,
    extra: ["calzado-deportivo", "calzado-running"], collections: ["deportiva", "ofertas"],
    tags: ["oferta"], sold: 87,
    desc: "Tenis de entrenamiento con soporte lateral y ajuste firme para rutinas de alta intensidad.",
    features: ["Soporte lateral", "Talón reforzado", "Malla transpirable", "Suela flexible"],
    materials: "Malla textil, entresuela EVA, suela de caucho.",
  },
  {
    name: "Cloud Lifestyle", kind: "tenis", gender: "mujer", price: 259900,
    colors: [C.beige, C.blanco], sizes: SIZES.tenisM,
    extra: ["calzado-lifestyle", "mujer-calzado-casual", "calzado-casual"], collections: ["nueva", "tendencias"],
    tags: ["nuevo"], sold: 52,
    desc: "Plataforma ligera y estética minimalista para un look cómodo y actual.",
    features: ["Suela tipo plataforma", "Plantilla acolchada", "Diseño minimalista"],
    materials: "Capellada sintética, suela EVA.",
  },
  {
    name: "Trail Edge", kind: "tenis", gender: "hombre", price: 279900,
    colors: [C.verde, C.negro], sizes: SIZES.tenisH,
    extra: ["calzado-deportivo"], collections: ["deportiva"],
    sold: 23,
    desc: "Tenis con suela de taches para terrenos irregulares y caminatas al aire libre.",
    features: ["Suela con taches multidireccionales", "Puntera reforzada", "Lengüeta fuelle"],
    materials: "Capellada textil y sintética, suela de caucho.",
  },
  // ---------- CAMISETAS (6) ----------
  {
    name: "Camiseta Essential Logo", kind: "camiseta", gender: "hombre", price: 69900,
    colors: [C.negro, C.blanco, C.gris], sizes: SIZES.ropa,
    extra: [], collections: ["mas-vendidos", "urbana"], tags: ["mas-vendido"], sold: 210,
    desc: "Camiseta básica de corte regular, ideal para usar sola o en capas.",
    features: ["Cuello redondo", "Corte regular", "Estampado frontal"],
    materials: "100% algodón peinado.",
  },
  {
    name: "Camiseta Oversize Street", kind: "camiseta", gender: "unisex", price: 79900,
    colors: [C.negro, C.beige], sizes: SIZES.ropa,
    extra: [], collections: ["nueva", "urbana", "tendencias"], tags: ["nuevo"], sold: 98,
    desc: "Fit holgado con hombro caído y estampado en espalda.",
    features: ["Fit oversize", "Hombro caído", "Estampado en espalda"],
    materials: "Algodón de alto gramaje.",
  },
  {
    name: "Camiseta Dry Sport", kind: "camiseta", gender: "hombre", price: 74900, compareAt: 89900,
    colors: [C.azul, C.negro], sizes: SIZES.ropa,
    extra: [], collections: ["deportiva", "ofertas"], tags: ["oferta"], sold: 76,
    desc: "Camiseta deportiva de secado rápido para entrenamiento.",
    features: ["Secado rápido", "Costuras planas", "Tejido liviano"],
    materials: "Poliéster técnico.",
  },
  {
    name: "Camiseta Crop Basic", kind: "camiseta", gender: "mujer", price: 59900,
    colors: [C.blanco, C.negro, C.rosa], sizes: SIZES.ropaM,
    extra: [], collections: ["tendencias"], sold: 64,
    desc: "Camiseta corta de tejido suave y ajuste cómodo.",
    features: ["Largo crop", "Tejido elástico", "Cuello redondo"],
    materials: "Algodón con elastano.",
  },
  {
    name: "Blusa Relax Fit", kind: "camiseta", gender: "mujer", price: 84900,
    colors: [C.beige, C.blanco], sizes: SIZES.ropaM,
    extra: ["mujer-blusas"], collections: ["nueva", "recomendados"], tags: ["nuevo"], sold: 31,
    desc: "Blusa fluida de corte relajado para un estilo casual elegante.",
    features: ["Corte relajado", "Tela fluida", "Mangas cortas"],
    materials: "Viscosa.",
  },
  {
    name: "Camiseta Training Women", kind: "camiseta", gender: "mujer", price: 69900,
    colors: [C.negro, C.vino], sizes: SIZES.ropaM,
    extra: [], collections: ["deportiva"], sold: 45,
    desc: "Camiseta deportiva entallada con tejido transpirable.",
    features: ["Ajuste entallado", "Transpirable", "Costuras planas"],
    materials: "Poliéster con elastano.",
  },
  // ---------- PANTALONES (4) ----------
  {
    name: "Jogger Urban Fleece", kind: "pantalon", gender: "hombre", price: 119900,
    colors: [C.negro, C.gris], sizes: SIZES.ropa,
    extra: ["hombre-joggers"], collections: ["urbana", "mas-vendidos"], tags: ["mas-vendido"], sold: 143,
    desc: "Jogger en tela perchada con puños y bolsillos laterales.",
    features: ["Pretina elástica con cordón", "Puños en tobillo", "Bolsillos laterales"],
    materials: "Algodón y poliéster perchado.",
  },
  {
    name: "Pantalón Cargo Utility", kind: "pantalon", gender: "hombre", price: 139900, compareAt: 159900,
    colors: [C.verde, C.beige, C.negro], sizes: SIZES.pantalon,
    extra: [], collections: ["tendencias", "ofertas"], tags: ["oferta"], sold: 58,
    desc: "Pantalón cargo de corte recto con bolsillos utilitarios.",
    features: ["Bolsillos cargo", "Corte recto", "Tela resistente"],
    materials: "Drill de algodón.",
  },
  {
    name: "Legging Motion", kind: "pantalon", gender: "mujer", price: 89900,
    colors: [C.negro, C.vino], sizes: SIZES.ropaM,
    extra: ["mujer-leggings"], collections: ["deportiva"], sold: 92,
    desc: "Legging de tiro alto con compresión suave.",
    features: ["Tiro alto", "Compresión suave", "No transparenta"],
    materials: "Poliamida con elastano.",
  },
  {
    name: "Pantalón Wide Leg", kind: "pantalon", gender: "mujer", price: 129900,
    colors: [C.beige, C.negro], sizes: SIZES.pantalonM,
    extra: [], collections: ["nueva", "tendencias"], tags: ["nuevo"], sold: 27,
    desc: "Pantalón de bota ancha y caída fluida.",
    features: ["Bota ancha", "Tiro alto", "Cierre frontal"],
    materials: "Lino y viscosa.",
  },
  // ---------- SUDADERAS (4) ----------
  {
    name: "Hoodie Signature", kind: "sudadera", gender: "unisex", price: 149900,
    colors: [C.negro, C.gris, C.beige], sizes: SIZES.ropa,
    extra: [], collections: ["mas-vendidos", "urbana"], tags: ["mas-vendido"], sold: 167,
    desc: "Buzo con capota y bolsillo canguro, interior perchado.",
    features: ["Capota con cordón", "Bolsillo canguro", "Interior perchado"],
    materials: "Algodón y poliéster.",
  },
  {
    name: "Sudadera Crew Essential", kind: "sudadera", gender: "hombre", price: 129900,
    colors: [C.azul, C.negro], sizes: SIZES.ropa,
    extra: [], collections: ["recomendados"], sold: 44,
    desc: "Sudadera cuello redondo de corte regular.",
    features: ["Cuello redondo", "Puños y pretina en rib", "Corte regular"],
    materials: "Algodón perchado.",
  },
  {
    name: "Hoodie Cropped", kind: "sudadera", gender: "mujer", price: 139900, compareAt: 159900,
    colors: [C.rosa, C.negro], sizes: SIZES.ropaM,
    extra: [], collections: ["tendencias", "ofertas"], tags: ["oferta"], sold: 61,
    desc: "Hoodie de largo corto con capota amplia.",
    features: ["Largo crop", "Capota amplia", "Interior suave"],
    materials: "Algodón y poliéster.",
  },
  {
    name: "Sudadera Tech Zip", kind: "sudadera", gender: "hombre", price: 159900,
    colors: [C.negro, C.gris], sizes: SIZES.ropa,
    extra: [], collections: ["deportiva", "nueva"], tags: ["nuevo"], sold: 19,
    desc: "Sudadera deportiva con media cremallera.",
    features: ["Media cremallera", "Tejido técnico", "Bolsillo lateral"],
    materials: "Poliéster técnico.",
  },
  // ---------- CHAQUETAS (4) ----------
  {
    name: "Chaqueta Windbreaker", kind: "chaqueta", gender: "unisex", price: 189900,
    colors: [C.negro, C.verde], sizes: SIZES.ropa,
    extra: [], collections: ["deportiva", "urbana"], sold: 54,
    desc: "Rompevientos liviano con capota guardable.",
    features: ["Repelente al agua", "Capota guardable", "Bolsillos con cremallera"],
    materials: "Nylon ripstop.",
  },
  {
    name: "Chaqueta Puffer City", kind: "chaqueta", gender: "hombre", price: 249900, compareAt: 289900,
    colors: [C.negro, C.beige], sizes: SIZES.ropa,
    extra: [], collections: ["tendencias", "ofertas"], tags: ["oferta"], sold: 33,
    desc: "Chaqueta acolchada para clima frío con cuello alto.",
    features: ["Relleno térmico", "Cuello alto", "Cremallera frontal"],
    materials: "Poliéster con relleno sintético.",
  },
  {
    name: "Chaqueta Bomber Classic", kind: "chaqueta", gender: "mujer", price: 199900,
    colors: [C.verde, C.negro], sizes: SIZES.ropaM,
    extra: [], collections: ["nueva", "urbana"], tags: ["nuevo"], sold: 22,
    desc: "Bomber de corte clásico con puños en rib.",
    features: ["Puños y pretina en rib", "Bolsillos laterales", "Forro interno"],
    materials: "Poliéster satinado.",
  },
  {
    name: "Chaqueta Denim Oversize", kind: "chaqueta", gender: "mujer", price: 209900,
    colors: [C.azul], sizes: SIZES.ropaM,
    extra: [], collections: ["recomendados"], sold: 18,
    desc: "Chaqueta en denim de corte amplio.",
    features: ["Corte oversize", "Botones metálicos", "Bolsillos de parche"],
    materials: "Denim 100% algodón.",
  },
  // ---------- GORRAS (4) ----------
  {
    name: "Gorra Classic Curve", kind: "gorra", gender: "unisex", price: 59900,
    colors: [C.negro, C.blanco, C.beige], sizes: SIZES.unica,
    extra: [], collections: ["mas-vendidos"], tags: ["mas-vendido"], sold: 184,
    desc: "Gorra de visera curva con cierre ajustable.",
    features: ["Visera curva", "Cierre ajustable", "Logo bordado"],
    materials: "Algodón twill.",
  },
  {
    name: "Gorra Snapback Flat", kind: "gorra", gender: "unisex", price: 64900,
    colors: [C.negro, C.azul], sizes: SIZES.unica,
    extra: [], collections: ["urbana", "tendencias"], sold: 73,
    desc: "Snapback de visera plana y copa estructurada.",
    features: ["Visera plana", "Cierre snapback", "Copa estructurada"],
    materials: "Poliéster y algodón.",
  },
  {
    name: "Gorra Trucker Mesh", kind: "gorra", gender: "hombre", price: 54900, compareAt: 64900,
    colors: [C.negro, C.gris], sizes: SIZES.unica,
    extra: [], collections: ["ofertas"], tags: ["oferta"], sold: 39,
    desc: "Gorra trucker con malla posterior.",
    features: ["Malla posterior", "Frente acolchado", "Cierre snapback"],
    materials: "Espuma y malla de poliéster.",
  },
  {
    name: "Gorra Sport Dry", kind: "gorra", gender: "mujer", price: 59900,
    colors: [C.blanco, C.rosa], sizes: SIZES.unica,
    extra: [], collections: ["deportiva", "nueva"], tags: ["nuevo"], sold: 21,
    desc: "Gorra deportiva liviana de secado rápido.",
    features: ["Secado rápido", "Banda antisudor", "Ajuste posterior"],
    materials: "Poliéster técnico.",
  },
  // ---------- BOLSOS (4) ----------
  {
    name: "Bolso Tote Urban", kind: "bolso", gender: "mujer", price: 109900,
    colors: [C.negro, C.beige], sizes: SIZES.unica,
    extra: [], collections: ["tendencias"], sold: 47,
    desc: "Bolso tipo tote amplio para el día a día.",
    features: ["Amplio compartimiento", "Bolsillo interno", "Asas reforzadas"],
    materials: "Lona de algodón.",
  },
  {
    name: "Bolso Crossbody Mini", kind: "bolso", gender: "mujer", price: 89900,
    colors: [C.negro, C.cafe, C.rosa], sizes: SIZES.unica,
    extra: [], collections: ["nueva", "recomendados"], tags: ["nuevo"], sold: 36,
    desc: "Bolso compacto cruzado con correa ajustable.",
    features: ["Correa ajustable", "Cierre con cremallera", "Tamaño compacto"],
    materials: "Cuero sintético.",
  },
  {
    name: "Bolso Duffel Gym", kind: "bolso", gender: "unisex", price: 139900, compareAt: 159900,
    colors: [C.negro, C.gris], sizes: SIZES.unica,
    extra: [], collections: ["deportiva", "ofertas"], tags: ["oferta"], sold: 29,
    desc: "Bolso deportivo con compartimiento para calzado.",
    features: ["Compartimiento para calzado", "Correa al hombro", "Base reforzada"],
    materials: "Poliéster resistente.",
  },
  {
    name: "Bolso Messenger", kind: "bolso", gender: "hombre", price: 119900,
    colors: [C.negro, C.verde], sizes: SIZES.unica,
    extra: [], collections: ["urbana"], sold: 17,
    desc: "Bolso mensajero con solapa y organizador interno.",
    features: ["Solapa con broche", "Organizador interno", "Correa acolchada"],
    materials: "Nylon.",
  },
  // ---------- RIÑONERAS (4) ----------
  {
    name: "Riñonera Street Pack", kind: "rinonera", gender: "unisex", price: 69900,
    colors: [C.negro, C.beige, C.verde], sizes: SIZES.unica,
    extra: [], collections: ["mas-vendidos", "urbana"], tags: ["mas-vendido"], sold: 156,
    desc: "Riñonera para usar en la cintura o cruzada al pecho.",
    features: ["Correa ajustable", "Dos compartimientos", "Cremalleras resistentes"],
    materials: "Nylon repelente al agua.",
  },
  {
    name: "Riñonera Sport Run", kind: "rinonera", gender: "unisex", price: 54900,
    colors: [C.negro, C.gris], sizes: SIZES.unica,
    extra: [], collections: ["deportiva"], sold: 48,
    desc: "Riñonera ligera para correr con espacio para celular.",
    features: ["Liviana", "Detalles reflectivos", "Espacio para celular"],
    materials: "Lycra y neopreno.",
  },
  {
    name: "Riñonera Leather Look", kind: "rinonera", gender: "mujer", price: 79900, compareAt: 94900,
    colors: [C.negro, C.cafe], sizes: SIZES.unica,
    extra: [], collections: ["tendencias", "ofertas"], tags: ["oferta"], sold: 34,
    desc: "Riñonera en acabado tipo cuero con herrajes dorados.",
    features: ["Herrajes metálicos", "Correa ajustable", "Bolsillo posterior"],
    materials: "Cuero sintético.",
  },
  {
    name: "Riñonera Utility XL", kind: "rinonera", gender: "hombre", price: 74900,
    colors: [C.negro, C.verde], sizes: SIZES.unica,
    extra: [], collections: ["nueva"], tags: ["nuevo"], sold: 12,
    desc: "Riñonera de mayor capacidad con varios bolsillos.",
    features: ["Gran capacidad", "Bolsillo frontal", "Hebilla de liberación rápida"],
    materials: "Poliéster resistente.",
  },
  // ---------- MOCHILAS (3) ----------
  {
    name: "Mochila Daily", kind: "mochila", gender: "unisex", price: 149900,
    colors: [C.negro, C.gris], sizes: SIZES.unica,
    extra: [], collections: ["mas-vendidos", "recomendados"], tags: ["mas-vendido"], sold: 91,
    desc: "Mochila con compartimiento acolchado para portátil.",
    features: ["Compartimiento para portátil de 15\"", "Espalda acolchada", "Bolsillos laterales"],
    materials: "Poliéster resistente.",
  },
  {
    name: "Mochila Roll Top", kind: "mochila", gender: "unisex", price: 169900,
    colors: [C.negro, C.verde], sizes: SIZES.unica,
    extra: [], collections: ["urbana", "nueva"], tags: ["nuevo"], sold: 25,
    desc: "Mochila de cierre enrollable, expandible.",
    features: ["Cierre roll top", "Repelente al agua", "Capacidad expandible"],
    materials: "Lona encerada.",
  },
  {
    name: "Mochila Mini City", kind: "mochila", gender: "mujer", price: 119900, compareAt: 139900,
    colors: [C.negro, C.beige, C.rosa], sizes: SIZES.unica,
    extra: [], collections: ["tendencias", "ofertas"], tags: ["oferta"], sold: 43,
    desc: "Mochila pequeña ideal para salidas.",
    features: ["Tamaño compacto", "Correas ajustables", "Bolsillo frontal"],
    materials: "Cuero sintético.",
  },
  // ---------- ACCESORIOS (2) ----------
  {
    name: "Medias Crew Pack x3", kind: "accesorio", gender: "unisex", price: 39900,
    colors: [C.blanco, C.negro], sizes: ["35-39", "40-44"],
    extra: ["accesorios-medias"], collections: ["recomendados"], sold: 120,
    desc: "Paquete de tres pares de medias de caña media.",
    features: ["Paquete x3", "Puño elástico", "Zona acolchada"],
    materials: "Algodón, poliéster y elastano.",
  },
  {
    name: "Cinturón Canvas", kind: "accesorio", gender: "hombre", price: 49900,
    colors: [C.negro, C.beige], sizes: ["S/M", "L/XL"],
    extra: ["accesorios-cinturones"], collections: [], sold: 15,
    desc: "Cinturón en lona con hebilla metálica.",
    features: ["Hebilla metálica", "Lona resistente"],
    materials: "Lona de poliéster, hebilla de aleación.",
  },
];

// Inventario determinístico (siempre igual) para que la demo sea reproducible.
function pseudo(seed: number) {
  const x = Math.sin(seed) * 10000;
  return x - Math.floor(x);
}

// ---------- PRODUCTOS REALES (por carpetas) ----------
// Cada carpeta public/productos/<MARCA>/<VERSIÓN>/ con fotos y producto.json se convierte en un producto.
// Los colores salen del nombre de las fotos (ver scripts/sync-images.mjs).
function folderProducts(): Product[] {
  return Object.entries(FOLDERS).flatMap(([reference, e]) => {
    const f = e.product;
    if (!f) return [];
    const variants = e.colors.flatMap((c) =>
      f.sizes.map((s) => ({
        id: `${reference}-${slugify(c.name)}-${slugify(s)}`,
        sku: `${reference}-${slugify(c.name).slice(0, 3).toUpperCase()}-${s}`,
        size: s,
        color: c.name,
        stock: f.stock,
      }))
    );
    const product: Product = {
      id: reference.toLowerCase(),
      slug: f.slug,
      name: f.name,
      brand: e.brand,
      reference,
      kind: f.kind,
      gender: f.gender,
      categories: Array.from(new Set([...kindCats[f.kind](f.gender), ...f.categories])),
      collections: f.collections,
      description: f.description,
      features: f.features,
      materials: f.materials,
      price: f.price,
      compareAtPrice: f.compareAtPrice,
      colors: e.colors,
      sizes: f.sizes,
      variants,
      images: [],
      tags: [
        ...(f.collections.includes("nueva") ? (["nuevo"] as const) : []),
        ...(f.compareAtPrice ? (["oferta"] as const) : []),
      ],
      active: true,
      demo: false,
      soldCount: 0,
      createdAt: f.createdAt,
      source: "carpeta",
    };
    return [{ ...product, fileStamp: stamp(JSON.stringify([f, e.colors])) }];
  });
}

/** Huella corta y estable de un texto. */
function stamp(s: string) {
  let h = 5381;
  for (let i = 0; i < s.length; i++) h = ((h << 5) + h + s.charCodeAt(i)) | 0;
  return (h >>> 0).toString(36);
}

export function seedProducts(): Product[] {
  return [...folderProducts(), ...demoProducts()];
}

function demoProducts(): Product[] {
  const counters: Partial<Record<ProductKind, number>> = {};
  const base = new Date("2026-11-01T12:00:00-05:00").getTime();

  return defs.map((d, i) => {
    counters[d.kind] = (counters[d.kind] ?? 0) + 1;
    const reference = `KV-${refPrefix[d.kind]}-${String(counters[d.kind]).padStart(3, "0")}`;
    const variants = d.colors.flatMap((c, ci) =>
      d.sizes.map((s, si) => {
        const r = pseudo(i * 97 + ci * 13 + si * 7);
        // ~10% agotado, ~15% inventario bajo, resto entre 4 y 15
        const stock = r < 0.1 ? 0 : r < 0.25 ? 1 + Math.floor(r * 8) % 3 : 4 + Math.floor(r * 12);
        return {
          id: `${reference}-${slugify(c.name)}-${slugify(s)}`,
          sku: `${reference}-${slugify(c.name).slice(0, 3).toUpperCase()}-${s}`,
          size: s,
          color: c.name,
          stock,
        };
      })
    );
    const categories = Array.from(new Set([...kindCats[d.kind](d.gender), ...d.extra]));
    const tags = d.tags ?? [];
    return {
      id: reference.toLowerCase(),
      slug: slugify(d.name),
      name: d.name,
      reference,
      kind: d.kind,
      gender: d.gender,
      categories,
      collections: d.collections,
      description: d.desc,
      features: d.features,
      materials: d.materials,
      price: d.price,
      compareAtPrice: d.compareAt,
      colors: d.colors,
      sizes: d.sizes,
      variants,
      images: [],
      tags,
      active: true,
      demo: true,
      soldCount: d.sold,
      // los "nuevos" son los más recientes
      createdAt: new Date(base + (tags.includes("nuevo") ? 20 : i % 15) * 86400000 + i * 60000).toISOString(),
    };
  });
}
