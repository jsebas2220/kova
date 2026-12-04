import type { Banner, Carrier, ShippingRate, StoreSettings } from "../types";

export function seedSettings(): StoreSettings {
  return {
    // PENDIENTE: número oficial de WhatsApp de KOVA (formato 57XXXXXXXXXX).
    // Se configura en Admin > Configuración.
    whatsappNumber: "",
    instagramUser: "@kova.360",
    instagramUrl: "https://www.instagram.com/kova.360/",
    // PENDIENTE: enlaces oficiales de Facebook y X (se configuran en Admin > Configuración).
    facebookUrl: "",
    xUrl: "",
    email: "",
    announcements: [
      { id: "a1", text: "Envíos a toda Colombia, sujetos a cobertura", active: true },
      { id: "a2", text: "Compra fácil y segura", active: true },
      { id: "a3", text: "Paga cuando recibas tu pedido", active: true },
      { id: "a4", text: "Descubre nuestras nuevas colecciones", active: true },
      { id: "a5", text: "Promociones especiales", active: true },
    ],
    shippingFallbackMessage:
      "El costo de envío a tu destino lo confirma un asesor de KOVA antes del despacho.",
    lowStockThreshold: 3,
    requireDocument: false,
    instagramImages: [],
  };
}

export function seedBanners(): Banner[] {
  return [
    {
      id: "hero-1",
      placement: "hero",
      title: "ESTILO EN CADA PASO.",
      subtitle:
        "Descubre nuevas formas de expresar tu personalidad. Encuentra tu estilo en KOVA.",
      primaryLabel: "DESCUBRIR COLECCIÓN",
      primaryHref: "/tienda?coleccion=nueva",
      secondaryLabel: "COMPRAR AHORA",
      secondaryHref: "/tienda",
      order: 0,
      visible: true,
    },
    {
      id: "hero-2",
      placement: "hero",
      title: "COMPRA AHORA Y PAGA CUANDO RECIBAS.",
      subtitle: "Pago contraentrega en toda la tienda. Sin pagos anticipados.",
      primaryLabel: "VER CALZADO",
      primaryHref: "/tienda/calzado",
      secondaryLabel: "VER OFERTAS",
      secondaryHref: "/tienda/ofertas",
      order: 1,
      visible: true,
    },
    {
      id: "promo-1",
      placement: "promo",
      title: "TU ESTILO. TU IDENTIDAD. TU CAMINO.",
      subtitle: "Moda urbana para todos los días.",
      primaryLabel: "MODA URBANA",
      primaryHref: "/tienda?coleccion=urbana",
      order: 0,
      visible: true,
    },
    {
      id: "promo-2",
      placement: "promo",
      title: "LA MODA CAMBIA. TU ESENCIA PERMANECE.",
      subtitle: "Colección deportiva.",
      primaryLabel: "VER COLECCIÓN",
      primaryHref: "/tienda?coleccion=deportiva",
      order: 1,
      visible: true,
    },
    {
      id: "promo-3",
      placement: "promo",
      title: "ENCUENTRA TU ESTILO EN KOVA.",
      subtitle: "Accesorios que completan tu look.",
      primaryLabel: "ACCESORIOS",
      primaryHref: "/tienda/accesorios",
      order: 2,
      visible: true,
    },
  ];
}

// Sin tarifas precargadas: el requerimiento prohíbe inventarlas.
// Se crean en Admin > Envíos.
export function seedShippingRates(): ShippingRate[] {
  return [];
}

export function seedCarriers(): Carrier[] {
  return [];
}
