import type { Banner, Carrier, ShippingRate, StoreSettings } from "../types";
import { FILE_BANNERS, FILE_CARRIERS, FILE_RATES, SETTINGS_FROM_FILE } from "../config/tienda";

// Todo viene de config/tienda.json, config/banners.json y config/envios.json (ver config/LEEME.txt).
export function seedSettings(): StoreSettings {
  return { ...SETTINGS_FROM_FILE };
}

export function seedBanners(): Banner[] {
  return FILE_BANNERS.map((b) => ({ ...b }));
}

// Sin tarifas inventadas: solo las escritas en config/envios.json.
export function seedShippingRates(): ShippingRate[] {
  return FILE_RATES.map((r) => ({ ...r }));
}

export function seedCarriers(): Carrier[] {
  return FILE_CARRIERS.map((c) => ({ ...c }));
}
