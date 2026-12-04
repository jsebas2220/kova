// Configuración de la tienda desde archivos (config/*.json), igual para TODOS los visitantes.
// Sin base de datos, lo que se edita en el panel solo queda en un navegador; por eso estos
// datos se manejan en archivos del proyecto. Ver config/LEEME.txt.
import tienda from "../../../config/tienda.json";
import bannersFile from "../../../config/banners.json";
import envios from "../../../config/envios.json";
import instagramPhotos from "../generated/instagram.json";
import type { Banner, Carrier, ShippingRate, StoreSettings } from "../types";
import { DEPARTMENTS, sameText } from "../colombia";

const str = (v: unknown) => (typeof v === "string" ? v.trim() : "");
const url = (v: unknown) => (/^https?:\/\//i.test(str(v)) ? str(v) : "");
const list = (v: unknown): unknown[] => (Array.isArray(v) ? v : []);
type Obj = Record<string, unknown>;

/**
 * Normaliza un número de WhatsApp colombiano a formato internacional sin "+":
 * "300 123 4567" -> "573001234567". Devuelve "" si no es válido.
 */
export function normalizeWhatsApp(raw: unknown): string {
  const d = str(raw).replace(/\D/g, "");
  if (/^3\d{9}$/.test(d)) return "57" + d;
  if (/^573\d{9}$/.test(d)) return d;
  return "";
}

const t = tienda as Obj;

/** Contacto y redes oficiales. */
export const CONTACT = {
  whatsappNumber: normalizeWhatsApp(t.whatsapp),
  whatsappRaw: str(t.whatsapp),
  instagramUser: str(t.instagramUsuario),
  instagramUrl: url(t.instagram),
  facebookUrl: url(t.facebook),
  xUrl: url(t.x),
};

/** Valores de StoreSettings que vienen del archivo (mandan sobre lo guardado en cualquier navegador). */
export const SETTINGS_FROM_FILE = {
  whatsappNumber: CONTACT.whatsappNumber,
  instagramUser: CONTACT.instagramUser,
  instagramUrl: CONTACT.instagramUrl,
  facebookUrl: CONTACT.facebookUrl,
  xUrl: CONTACT.xUrl,
  email: /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(str(t.correo)) ? str(t.correo) : "",
  announcements: list(t.anuncios)
    .map(str)
    .filter(Boolean)
    .map((text, i) => ({ id: `a${i + 1}`, text, active: true })),
  requireDocument: t.pedirDocumentoEnCheckout === true,
  lowStockThreshold: Math.max(0, Math.floor(Number(t.inventarioBajo ?? 3)) || 0),
  shippingFallbackMessage:
    str(t.mensajeEnvioSinTarifa) || "El costo de envío a tu destino lo confirma un asesor de KOVA antes del despacho.",
  instagramImages: (instagramPhotos as string[]).slice(0, 6),
} satisfies Partial<StoreSettings>;
export const FILE_SETTING_KEYS = Object.keys(SETTINGS_FROM_FILE) as (keyof typeof SETTINGS_FROM_FILE)[];

// ---------- Banners ----------
const button = (v: unknown) => {
  const b = (v ?? {}) as Obj;
  return str(b.texto) && str(b.enlace) ? { label: str(b.texto), href: str(b.enlace) } : null;
};
function toBanner(v: unknown, placement: Banner["placement"], order: number): Banner {
  const b = (v ?? {}) as Obj;
  const b1 = button(b.boton1);
  const b2 = button(b.boton2);
  return {
    id: `${placement}-${order + 1}`,
    placement,
    title: str(b.titulo),
    subtitle: str(b.subtitulo),
    imageDesktop: str(b.imagenEscritorio) || undefined,
    imageMobile: str(b.imagenCelular) || undefined,
    primaryLabel: b1?.label,
    primaryHref: b1?.href,
    secondaryLabel: b2?.label,
    secondaryHref: b2?.href,
    order,
    visible: b.visible !== false,
  };
}
const bf = bannersFile as Obj;
export const FILE_BANNERS: Banner[] = [
  ...list(bf.principales).map((b, i) => toBanner(b, "hero", i)),
  ...list(bf.promocionales).map((b, i) => toBanner(b, "promo", i)),
];

// ---------- Envíos ----------
const e = envios as Obj;
export const FILE_RATES: ShippingRate[] = list(e.tarifas).map((v, i) => {
  const r = (v ?? {}) as Obj;
  const dep = DEPARTMENTS.find((d) => sameText(d.name, str(r.departamento)));
  return {
    id: `t${i + 1}`,
    department: dep?.name ?? str(r.departamento),
    city: str(r.ciudad),
    price: Math.max(0, Math.round(Number(r.precio) || 0)),
    estimatedDays: str(r.dias),
    carrier: str(r.transportadora),
    active: r.activa !== false,
  };
});
/** Tarifas cuyo departamento no se reconoce (no se aplicarían en el checkout). */
export const RATE_WARNINGS = FILE_RATES.filter((r) => !DEPARTMENTS.some((d) => d.name === r.department)).map(
  (r) => `"${r.department}" no es un departamento reconocido`
);
export const FILE_CARRIERS: Carrier[] = list(e.transportadoras).map((v, i) => {
  const c = (v ?? {}) as Obj;
  return { id: `c${i + 1}`, name: str(c.nombre), trackingUrl: str(c.rastreo), active: c.activa !== false };
});
