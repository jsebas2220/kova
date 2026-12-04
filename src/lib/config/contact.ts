import data from "../../../config/tienda.json";

/**
 * Normaliza un número de WhatsApp colombiano a formato internacional sin "+":
 * "300 123 4567" -> "573001234567", "+57 300 123 4567" -> "573001234567".
 * Devuelve "" si no es válido.
 */
export function normalizeWhatsApp(raw: string): string {
  const d = String(raw ?? "").replace(/\D/g, "");
  if (/^3\d{9}$/.test(d)) return "57" + d;
  if (/^573\d{9}$/.test(d)) return d;
  return "";
}

const url = (v: unknown) => (typeof v === "string" && /^https?:\/\//i.test(v.trim()) ? v.trim() : "");

/** Contacto y redes oficiales, tomados de config/tienda.json (iguales para todos los visitantes). */
export const CONTACT = {
  whatsappNumber: normalizeWhatsApp(data.whatsapp),
  whatsappRaw: String(data.whatsapp ?? "").trim(),
  instagramUser: String(data.instagramUsuario ?? "").trim(),
  instagramUrl: url(data.instagram),
  facebookUrl: url(data.facebook),
  xUrl: url(data.x),
};

/** Campos de configuración que mandan desde el archivo y no desde el navegador. */
export const CONTACT_KEYS = ["whatsappNumber", "instagramUser", "instagramUrl", "facebookUrl", "xUrl"] as const;
