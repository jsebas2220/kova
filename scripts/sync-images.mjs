// Catálogo por carpetas de KOVA.
//
//   public/productos/<MARCA>/<VERSIÓN>/
//       fotos (.jpg .jpeg .png .webp .avif)  -> el color se detecta por el nombre: "CAT CORTE MEDIO AZUL 3.jpg"
//       producto.json                         -> precio, tallas, descripción... (se crea solo la primera vez)
//
// Este script:
//   1. Optimiza las fotos al formato de la tienda (vertical 4:5, 1080x1350, WebP) en public/productos-web/.
//      Las fotos cuadradas u horizontales no se recortan: se completan con un fondo desenfocado de la misma foto.
//   2. Crea producto.json con una plantilla en las carpetas nuevas.
//   3. Genera src/lib/generated/product-images.json, que la tienda lee para mostrar los productos.
//
// Se ejecuta solo con `npm run dev` (y queda vigilando cambios) y con `npm run build`;
// a mano: `npm run imagenes`.

import { readdirSync, statSync, writeFileSync, readFileSync, mkdirSync, existsSync, rmSync, watch } from "node:fs";
import { join, extname, relative, sep } from "node:path";
import { spawn } from "node:child_process";
import { fileURLToPath } from "node:url";
import { createHash } from "node:crypto";
import sharp from "sharp";

const CWD = process.cwd();
const ROOT = join(CWD, "public", "productos");
const WEB = join(CWD, "public", "productos-web");
const OUT_DIR = join(CWD, "src", "lib", "generated");
const OUT = join(OUT_DIR, "product-images.json");
// Fotos de la sección "KOVA en tu día a día" (Instagram) del inicio
const IG_ROOT = join(CWD, "public", "instagram");
const IG_OUT = join(OUT_DIR, "instagram.json");
const EXT = new Set([".jpg", ".jpeg", ".png", ".webp", ".avif"]);
const W = 1080;
const H = 1350;
const KINDS = ["tenis", "camiseta", "pantalon", "sudadera", "chaqueta", "gorra", "bolso", "rinonera", "mochila", "accesorio"];
const GENDERS = ["hombre", "mujer", "unisex"];

// Colores reconocidos en el nombre de las fotos (sin tildes, en minúscula).
const COLORS = {
  "azul marino": ["Azul marino", "#1F2A44"],
  "verde oliva": ["Verde oliva", "#5B6347"],
  "rosa palo": ["Rosa palo", "#E3B9B4"],
  negro: ["Negro", "#111111"],
  blanco: ["Blanco", "#F4F4F2"],
  gris: ["Gris", "#6B6E73"],
  azul: ["Azul", "#26345C"],
  celeste: ["Celeste", "#8EC5E8"],
  beige: ["Beige", "#D8C7A8"],
  crema: ["Crema", "#F1E6D0"],
  marron: ["Marrón", "#6F4E37"],
  cafe: ["Café", "#6F4E37"],
  camel: ["Camel", "#C19A6B"],
  miel: ["Miel", "#C68E3F"],
  avellana: ["Avellana", "#A0673A"],
  chocolate: ["Chocolate", "#4B2E22"],
  tabaco: ["Tabaco", "#7A4B2A"],
  cognac: ["Coñac", "#9A4E1F"],
  conac: ["Coñac", "#9A4E1F"],
  arena: ["Arena", "#C9B48E"],
  hueso: ["Hueso", "#E9E1CF"],
  vinotinto: ["Vinotinto", "#5E1A24"],
  oro: ["Oro", "#D4A23A"],
  dorado: ["Dorado", "#CDAA73"],
  plateado: ["Plateado", "#C0C0C0"],
  amarillo: ["Amarillo", "#E8C547"],
  mostaza: ["Mostaza", "#C9A227"],
  naranja: ["Naranja", "#E07B39"],
  rojo: ["Rojo", "#B3261E"],
  vino: ["Vino", "#6B1F2A"],
  rosa: ["Rosa", "#E8A0B4"],
  morado: ["Morado", "#5E3B7A"],
  lila: ["Lila", "#B59AD0"],
  verde: ["Verde", "#3F6B3A"],
  caqui: ["Caqui", "#8B7D5B"],
  kaki: ["Caqui", "#8B7D5B"],
  terracota: ["Terracota", "#B5563A"],
  turquesa: ["Turquesa", "#2BA6A0"],
};
// Palabras del nombre de archivo que NO son un color.
const GENERIC = new Set(
  "foto fotos portada principal ugc expectativa detalle detalles lateral frente frontal trasera posterior suela caja vista general img image imagen dsc whatsapp final copia copy editada edit".split(" ")
);

const TEASER = new Set(["expectativa", "proximamente", "teaser"]);
const natural = (a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" });
const isDir = (p) => existsSync(p) && statSync(p).isDirectory();
// "BrahamaCuero" -> "Brahama Cuero"
const uncamel = (s) => s.replace(/(\p{Ll})(\p{Lu})/gu, "$1 $2");
const plain = (s) => uncamel(s).normalize("NFD").replace(/[̀-ͯ]/g, "").toLowerCase();
const slug = (s) => plain(s).replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
const words = (s) => plain(s).split(/[^a-z0-9]+/).filter(Boolean);
const pretty = (s) => uncamel(s).replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim();
const title = (s) => pretty(s).toLowerCase().replace(/(^|\s)\p{L}/gu, (m) => m.toUpperCase());
const today = () => new Date().toISOString().slice(0, 10);

/** Color de una foto según su nombre, quitando marca, versión y números. */
function colorOf(file, ignore) {
  const w = words(file.replace(/\.[^.]+$/, "")).filter((t) => !ignore.has(t) && !/^\d+$/.test(t));
  const joined = w.join(" ");
  for (const key of Object.keys(COLORS)) {
    if (key.includes(" ") ? ` ${joined} `.includes(` ${key} `) : w.includes(key)) return { key, name: COLORS[key][0], hex: COLORS[key][1] };
  }
  const rest = w.filter((t) => !GENERIC.has(t) && t.length > 2);
  if (rest.length) return { key: rest.join(" "), name: title(rest.join(" ")), hex: "#8A8D91", unknown: true };
  return null;
}

function defaultReference(brand, version) {
  const b = words(brand);
  let v = words(version);
  if (b.length && b.every((w, i) => v[i] === w)) v = v.slice(b.length);
  return [...b, ...v].join("-").toUpperCase();
}

function template(brand, version) {
  return {
    _ayuda:
      "Edita los datos y guarda. Con 'npm run dev' encendido la tienda se actualiza sola. precio: en pesos, sin puntos. precioAntes: 0 si no tiene descuento. genero: hombre | mujer | unisex. publicado: false lo oculta. El producto solo se publica cuando tiene precio.",
    nombre: title(version),
    referencia: defaultReference(brand, version),
    precio: 0,
    precioAntes: 0,
    genero: "hombre",
    tipo: "tenis",
    categorias: ["calzado-casual"],
    colecciones: ["nueva"],
    tallas: ["38", "39", "40", "41", "42", "43"],
    unidadesPorTallaYColor: 5,
    descripcion: "",
    caracteristicas: [],
    materiales: "",
    publicado: true,
    fecha: today(),
  };
}

/** Lleva la foto a 4:5 sin cortar el producto. */
async function optimize(src, out) {
  const img = sharp(src).rotate();
  const { width = W, height = H } = await img.metadata();
  const ratio = width / height;
  if (ratio <= (W / H) * 1.04) {
    // vertical o casi 4:5: recorte mínimo
    await img.resize(W, H, { fit: "cover", position: "centre" }).webp({ quality: 84 }).toFile(out);
    return;
  }
  // cuadrada u horizontal: foto completa sobre fondo desenfocado de sí misma
  const bg = await sharp(src).rotate().resize(W, H, { fit: "cover" }).blur(40).modulate({ brightness: 0.95 }).toBuffer();
  const fg = await sharp(src).rotate().resize(W, H, { fit: "inside" }).toBuffer({ resolveWithObject: true });
  await sharp(bg)
    .composite([{ input: fg.data, left: Math.round((W - fg.info.width) / 2), top: Math.round((H - fg.info.height) / 2) }])
    .webp({ quality: 84 })
    .toFile(out);
}

function listFiles(dir) {
  if (!isDir(dir)) return [];
  return readdirSync(dir).flatMap((f) => {
    const p = join(dir, f);
    return isDir(p) ? listFiles(p) : [p];
  });
}

let running = false;
let again = false;

export async function sync({ quiet = false } = {}) {
  if (running) return void (again = true);
  running = true;
  const manifest = {};
  const warnings = [];
  const notes = [];
  const expected = new Set();
  const CACHE = join(WEB, ".cache.json");
  let cache = {};
  try {
    cache = JSON.parse(readFileSync(CACHE, "utf8"));
  } catch {}
  let photos = 0;
  let products = 0;

  for (const brand of isDir(ROOT) ? readdirSync(ROOT).sort(natural) : []) {
    const brandPath = join(ROOT, brand);
    if (!isDir(brandPath)) continue;
    for (const version of readdirSync(brandPath).sort(natural)) {
      const dir = join(brandPath, version);
      if (!isDir(dir)) continue;
      const where = `${brand}/${version}`;
      // Las fotos de expectativa ("Próximamente") no van en la galería de un producto a la venta.
      const all = readdirSync(dir).filter((f) => EXT.has(extname(f).toLowerCase())).sort(natural);
      const files = all.filter((f) => !words(f).some((w) => TEASER.has(w)));
      for (const f of all) if (!files.includes(f)) notes.push(`${where}/${f}: foto de expectativa, no se muestra en la galería del producto.`);
      if (!files.length) continue;

      // producto.json
      const jsonPath = join(dir, "producto.json");
      let info;
      if (!existsSync(jsonPath)) {
        info = template(brand, version);
        writeFileSync(jsonPath, JSON.stringify(info, null, 2) + "\n");
        warnings.push(`${where}: se creó producto.json. Complétalo con el precio para publicar el producto.`);
      } else {
        try {
          info = JSON.parse(readFileSync(jsonPath, "utf8").replace(/^﻿/, ""));
        } catch (e) {
          warnings.push(`${where}/producto.json tiene un error de formato (${e.message}); no se publica.`);
          info = null;
        }
      }

      const reference = String(info?.referencia || defaultReference(brand, version)).trim().toUpperCase();
      if (manifest[reference]) {
        warnings.push(`La referencia ${reference} está repetida (${where} y ${manifest[reference].folder}); se omite ${where}.`);
        continue;
      }

      // fotos -> 4:5 WebP
      const ignore = new Set([...words(brand), ...words(version), ...words(info?.nombre ?? ""), ...words(info?.marca ?? "")]);
      const outDir = join(WEB, slug(brand), slug(reference));
      mkdirSync(outDir, { recursive: true });
      const images = [];
      const colors = [];
      for (const [i, f] of files.entries()) {
        const color = colorOf(f, ignore);
        if (color?.unknown) warnings.push(`${where}/${f}: "${color.name}" no es un color conocido; se muestra en gris. Revisa el nombre o agrégalo en scripts/sync-images.mjs.`);
        if (color && !colors.some((c) => c.name === color.name)) colors.push({ name: color.name, hex: color.hex });
        const src = join(dir, f);
        // La huella del original va en el nombre: si la foto cambia, cambia su dirección
        // y ni el navegador ni el optimizador de imágenes muestran una versión vieja.
        const st = statSync(src);
        const key = `${where}/${f}|${Math.round(st.mtimeMs)}|${st.size}`;
        const hash = createHash("sha1").update(key).digest("hex").slice(0, 8);
        const name = `${String(i + 1).padStart(2, "0")}-${color ? slug(color.name) : "general"}-${hash}.webp`;
        const out = join(outDir, name);
        expected.add(out);
        if (!existsSync(out) || cache[out] !== key) {
          try {
            await optimize(src, out);
            cache[out] = key;
          } catch (e) {
            warnings.push(`${where}/${f}: no se pudo procesar (${e.message}).`);
            continue;
          }
        }
        images.push("/" + relative(join(CWD, "public"), out).split(sep).map(encodeURIComponent).join("/"));
        photos++;
      }

      // datos del producto
      let product = null;
      if (info) {
        const price = Number(info.precio) || 0;
        const kind = KINDS.includes(info.tipo) ? info.tipo : "tenis";
        const gender = GENDERS.includes(info.genero) ? info.genero : "unisex";
        const sizes = (Array.isArray(info.tallas) && info.tallas.length ? info.tallas : ["Única"]).map(String);
        if (info.publicado === false) warnings.push(`${where}: publicado = false, no se muestra en la tienda.`);
        else if (price <= 0) warnings.push(`${where}: falta el precio en producto.json; no se publica todavía.`);
        else if (!colors.length) warnings.push(`${where}: ninguna foto indica el color en el nombre (ej. "NEGRO 1.jpg"); no se publica.`);
        else {
          const compareAt = Number(info.precioAntes) || 0;
          product = {
            slug: info.slug ? slug(String(info.slug)) : slug(`${info.marca || brand} ${info.nombre || version}`),
            name: String(info.nombre || title(version)),
            kind,
            gender,
            categories: Array.isArray(info.categorias) ? info.categorias.map(String) : [],
            collections: Array.isArray(info.colecciones) ? info.colecciones.map(String) : [],
            description: String(info.descripcion || ""),
            features: Array.isArray(info.caracteristicas) ? info.caracteristicas.map(String) : [],
            materials: String(info.materiales || ""),
            price,
            compareAtPrice: compareAt > price ? compareAt : undefined,
            sizes,
            stock: Math.max(0, Math.floor(Number(info.unidadesPorTallaYColor ?? 5))),
            createdAt: /^\d{4}-\d{2}-\d{2}/.test(String(info.fecha)) ? `${String(info.fecha).slice(0, 10)}T12:00:00-05:00` : `${today()}T12:00:00-05:00`,
          };
          products++;
        }
      }

      // "marca" en producto.json reemplaza el nombre de la carpeta (ej. carpeta BOLSOS, marca Vélez)
      const shownBrand = info?.marca ? String(info.marca).trim() : pretty(brand);
      manifest[reference] = { brand: shownBrand, folder: where, images, colors, product };
    }
  }

  // fotos de Instagram: cuadradas 1080x1080
  const igImages = [];
  const igFiles = isDir(IG_ROOT) ? readdirSync(IG_ROOT).filter((f) => EXT.has(extname(f).toLowerCase())).sort(natural).slice(0, 6) : [];
  if (igFiles.length) mkdirSync(join(WEB, "instagram"), { recursive: true });
  for (const [i, f] of igFiles.entries()) {
    const src = join(IG_ROOT, f);
    const st = statSync(src);
    const key = `instagram/${f}|${Math.round(st.mtimeMs)}|${st.size}`;
    const out = join(WEB, "instagram", `${String(i + 1).padStart(2, "0")}-${createHash("sha1").update(key).digest("hex").slice(0, 8)}.webp`);
    expected.add(out);
    if (!existsSync(out) || cache[out] !== key) {
      try {
        await sharp(src).rotate().resize(1080, 1080, { fit: "cover", position: "attention" }).webp({ quality: 82 }).toFile(out);
        cache[out] = key;
      } catch (e) {
        warnings.push(`instagram/${f}: no se pudo procesar (${e.message}).`);
        continue;
      }
    }
    igImages.push("/" + relative(join(CWD, "public"), out).split(sep).map(encodeURIComponent).join("/"));
  }
  const igJson = JSON.stringify(igImages, null, 2) + "\n";
  if (!existsSync(IG_OUT) || readFileSync(IG_OUT, "utf8") !== igJson) writeFileSync(IG_OUT, igJson);

  // borra fotos optimizadas que ya no corresponden a ninguna original
  for (const f of listFiles(WEB)) if (!expected.has(f) && f !== CACHE) rmSync(f);
  for (const k of Object.keys(cache)) if (!expected.has(k)) delete cache[k];
  mkdirSync(WEB, { recursive: true });
  writeFileSync(CACHE, JSON.stringify(cache));
  const pruneEmpty = (dir) => {
    if (!isDir(dir)) return;
    for (const d of readdirSync(dir)) pruneEmpty(join(dir, d));
    if (dir !== WEB && !readdirSync(dir).length) rmSync(dir, { recursive: true });
  };
  pruneEmpty(WEB);

  mkdirSync(OUT_DIR, { recursive: true });
  const json = JSON.stringify(manifest, null, 2) + "\n";
  if (!existsSync(OUT) || readFileSync(OUT, "utf8") !== json) writeFileSync(OUT, json);
  if (!quiet || warnings.length) console.log(`[catálogo] ${Object.keys(manifest).length} carpetas, ${products} productos publicados, ${photos} fotos · ${igImages.length} fotos de Instagram`);
  for (const n of notes) console.log(`[catálogo] ${n}`);
  for (const w of warnings) console.warn(`[catálogo] ${w}`);

  running = false;
  if (again) {
    again = false;
    await sync({ quiet: true });
  }
}

/** Vigila public/productos y vuelve a sincronizar cuando cambia algo (modo desarrollo). */
export function watchCatalog() {
  if (!isDir(ROOT)) mkdirSync(ROOT, { recursive: true });
  let t;
  let busy = false;
  let pending = false;
  const run = () => {
    clearTimeout(t);
    // proceso nuevo en cada cambio: así siempre corre la versión actual de este script
    t = setTimeout(() => {
      if (busy) return void (pending = true);
      busy = true;
      const child = spawn(process.execPath, [fileURLToPath(import.meta.url)], { stdio: "inherit" });
      child.on("exit", () => {
        busy = false;
        if (pending) {
          pending = false;
          run();
        }
      });
    }, 800);
  };
  watch(ROOT, { recursive: true }, run);
  if (!isDir(IG_ROOT)) mkdirSync(IG_ROOT, { recursive: true });
  watch(IG_ROOT, { recursive: true }, run);
  console.log("[catálogo] vigilando public/productos: los cambios se aplican solos");
}

if (process.argv[1] && import.meta.url.endsWith(process.argv[1].split(sep).join("/").split("/").pop())) {
  await sync();
  if (process.argv.includes("--watch")) watchCatalog();
}
