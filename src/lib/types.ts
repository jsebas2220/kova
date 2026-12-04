// Modelo de datos de KOVA.
// Estos tipos son el contrato entre la interfaz y la capa de datos (src/lib/store).
// Cuando se conecte un backend (Supabase/PostgreSQL), las tablas deben seguir esta forma.

export type Gender = "hombre" | "mujer" | "unisex";

/** Tipo de prenda: decide la imagen genérica y si exige talla/color. */
export type ProductKind =
  | "tenis"
  | "camiseta"
  | "pantalon"
  | "sudadera"
  | "chaqueta"
  | "gorra"
  | "bolso"
  | "rinonera"
  | "mochila"
  | "accesorio";

export interface ProductColor {
  name: string;
  hex: string;
}

/** Variante = combinación talla + color con su propio inventario. */
export interface Variant {
  id: string;
  size: string;
  color: string; // nombre del color (ProductColor.name)
  stock: number;
  sku: string;
}

export type ProductTag = "nuevo" | "oferta" | "mas-vendido";

export interface Product {
  id: string;
  slug: string;
  name: string;
  /** Marca del producto (ej. KOVA, Nike, Adidas). Vacío = se toma de la carpeta de fotos o KOVA. */
  brand?: string;
  reference: string;
  kind: ProductKind;
  gender: Gender;
  /** Slugs de categorías (y subcategorías) a las que pertenece. */
  categories: string[];
  /** Colecciones de la página principal: nueva, tendencias, urbana, deportiva... */
  collections: string[];
  description: string;
  features: string[];
  materials: string;
  price: number;
  compareAtPrice?: number;
  colors: ProductColor[];
  sizes: string[];
  variants: Variant[];
  /**
   * Fotografías subidas o enlazadas desde el panel. Si está vacío se usan las
   * de la carpeta public/productos/<MARCA>/<REFERENCIA>/ y, si tampoco hay,
   * la imagen genérica del tipo de producto (ver lib/product-media.ts).
   */
  images: string[];
  tags: ProductTag[];
  active: boolean;
  /** true = producto de demostración, reemplazar por productos reales. */
  demo: boolean;
  soldCount: number;
  createdAt: string;
  /** "carpeta" = producto creado desde public/productos/<MARCA>/<VERSIÓN>/producto.json. */
  source?: "carpeta";
  /** Huella de producto.json: si cambia, el navegador toma los datos nuevos del archivo. */
  fileStamp?: string;
}

export interface Category {
  id: string;
  slug: string;
  name: string;
  parentId: string | null;
  order: number;
  image?: string;
  /** Tipo usado para la imagen genérica si no hay foto. */
  kind?: ProductKind;
  showInHome: boolean;
}

export interface Banner {
  id: string;
  placement: "hero" | "promo";
  title: string;
  subtitle: string;
  imageDesktop?: string;
  imageMobile?: string;
  primaryLabel?: string;
  primaryHref?: string;
  secondaryLabel?: string;
  secondaryHref?: string;
  order: number;
  visible: boolean;
}

export interface ShippingRate {
  id: string;
  department: string;
  /** Vacío = aplica a todo el departamento. */
  city: string;
  price: number;
  estimatedDays: string;
  carrier: string;
  active: boolean;
}

export interface Carrier {
  id: string;
  name: string;
  trackingUrl: string; // usar {guia} como marcador
  active: boolean;
}

export interface StoreSettings {
  whatsappNumber: string; // formato internacional sin "+", ej. 573001234567
  instagramUser: string;
  instagramUrl: string;
  /** Enlace a la página de Facebook. Vacío = no se muestra. */
  facebookUrl: string;
  /** Enlace al perfil de X (Twitter). Vacío = no se muestra. */
  xUrl: string;
  email: string;
  announcements: { id: string; text: string; active: boolean }[];
  /** Si no hay tarifa para el destino: se informa que el envío se confirma con el asesor. */
  shippingFallbackMessage: string;
  lowStockThreshold: number;
  requireDocument: boolean;
  /** Fotos para la sección de Instagram (hasta integrar el feed oficial vía API de Meta). */
  instagramImages: string[];
}

export type OrderStatus =
  | "nuevo"
  | "pendiente"
  | "confirmado"
  | "preparacion"
  | "despachado"
  | "en-camino"
  | "entregado"
  | "no-entregado"
  | "cancelado";

export interface OrderItem {
  productId: string;
  variantId: string;
  name: string;
  brand?: string;
  reference: string;
  size: string;
  color: string;
  quantity: number;
  unitPrice: number;
  compareAtPrice?: number;
  image?: string;
  kind: ProductKind;
  colorHex?: string;
}

export interface Customer {
  fullName: string;
  document?: string;
  phone: string;
  email?: string;
  department: string;
  city: string;
  neighborhood: string;
  address: string;
  notes?: string;
}

export interface OrderEvent {
  at: string;
  status: OrderStatus;
  note?: string;
}

export interface Order {
  id: string;
  number: string;
  idempotencyKey: string;
  createdAt: string;
  customer: Customer;
  items: OrderItem[];
  subtotal: number;
  discount: number;
  shipping: number | null; // null = por confirmar
  total: number;
  paymentMethod: "contraentrega";
  status: OrderStatus;
  history: OrderEvent[];
  carrier?: string;
  trackingNumber?: string;
  shippedAt?: string;
  deliveredAt?: string;
  paymentReceived: boolean;
  adminNotes?: string;
  stockReturned?: boolean;
  acceptedTermsAt: string;
}

export interface Subscriber {
  email: string;
  createdAt: string;
}
