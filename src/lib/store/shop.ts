"use client";

// ============================================================================
// CAPA DE DATOS DE KOVA (modo sin backend)
// ----------------------------------------------------------------------------
// Toda lectura/escritura de catálogo, pedidos y configuración pasa por aquí.
// Hoy los datos viven en el navegador (localStorage) para que la tienda y el
// panel funcionen de punta a punta en modo demostración.
//
// IMPORTANTE: en este modo cada navegador tiene su propia copia de los datos.
// Un pedido hecho desde el celular de un cliente NO llega al panel del
// administrador; por eso la confirmación envía el pedido por WhatsApp.
// Al conectar Supabase/PostgreSQL se reemplazan estas acciones por llamadas a
// la API manteniendo las mismas firmas (ver docs/ARQUITECTURA.md).
// ============================================================================

import { create } from "zustand";
import { FILE_SETTING_KEYS } from "../config/tienda";
import { createJSONStorage, persist } from "zustand/middleware";
import type {
  Banner,
  Carrier,
  Category,
  Customer,
  Order,
  OrderStatus,
  Product,
  ShippingRate,
  StoreSettings,
  Subscriber,
} from "../types";
import { seedCategories } from "../seed/categories";
import { seedProducts } from "../seed/products";
import {
  seedBanners,
  seedCarriers,
  seedSettings,
  seedShippingRates,
} from "../seed/content";
import { findShippingRate } from "../catalog";
import { uid } from "../format";
import { safeStorage } from "./storage";
import { brandOf, imagesOf } from "../product-media";
import type { CartLine } from "./cart";

export interface PlaceOrderInput {
  idempotencyKey: string;
  customer: Customer;
  lines: CartLine[];
  acceptedTerms: boolean;
}

export type PlaceOrderResult =
  | { ok: true; order: Order; duplicate: boolean }
  | { ok: false; error: string; problems?: { variantId: string; available: number }[] };

interface ShopState {
  products: Product[];
  categories: Category[];
  banners: Banner[];
  settings: StoreSettings;
  shippingRates: ShippingRate[];
  carriers: Carrier[];
  orders: Order[];
  subscribers: Subscriber[];

  // Productos
  saveProduct: (p: Product) => void;
  deleteProduct: (id: string) => void;
  setVariantStock: (productId: string, variantId: string, stock: number) => void;
  // Categorías
  saveCategory: (c: Category) => void;
  deleteCategory: (id: string) => void;
  moveCategory: (id: string, dir: -1 | 1) => void;
  // Banners
  saveBanner: (b: Banner) => void;
  deleteBanner: (id: string) => void;
  // Configuración y envíos
  updateSettings: (patch: Partial<StoreSettings>) => void;
  saveShippingRate: (r: ShippingRate) => void;
  deleteShippingRate: (id: string) => void;
  saveCarrier: (c: Carrier) => void;
  deleteCarrier: (id: string) => void;
  // Pedidos
  placeOrder: (input: PlaceOrderInput) => PlaceOrderResult;
  updateOrder: (id: string, patch: Partial<Order>, note?: string) => void;
  // Marketing
  subscribe: (email: string) => boolean;
  // Utilidades
  resetDemo: () => void;
}

const initialData = () => ({
  products: seedProducts(),
  categories: seedCategories(),
  banners: seedBanners(),
  settings: seedSettings(),
  shippingRates: seedShippingRates(),
  carriers: seedCarriers(),
  orders: [] as Order[],
  subscribers: [] as Subscriber[],
});

function orderNumber(existing: Order[]) {
  const d = new Date();
  const ymd = `${String(d.getFullYear()).slice(2)}${String(d.getMonth() + 1).padStart(2, "0")}${String(d.getDate()).padStart(2, "0")}`;
  let n: string;
  do {
    n = `KV-${ymd}-${uid().slice(0, 5).toUpperCase()}`;
  } while (existing.some((o) => o.number === n));
  return n;
}

const RESTOCK_STATUSES: OrderStatus[] = ["cancelado", "no-entregado"];

export const useShop = create<ShopState>()(
  persist(
    (set, get) => ({
      ...initialData(),

      saveProduct: (p) =>
        set((s) => ({
          products: s.products.some((x) => x.id === p.id)
            ? s.products.map((x) => (x.id === p.id ? p : x))
            : [p, ...s.products],
        })),
      deleteProduct: (id) => set((s) => ({ products: s.products.filter((p) => p.id !== id) })),
      setVariantStock: (productId, variantId, stock) =>
        set((s) => ({
          products: s.products.map((p) =>
            p.id !== productId
              ? p
              : {
                  ...p,
                  variants: p.variants.map((v) =>
                    v.id === variantId ? { ...v, stock: Math.max(0, Math.floor(stock)) } : v
                  ),
                }
          ),
        })),

      saveCategory: (c) =>
        set((s) => ({
          categories: s.categories.some((x) => x.id === c.id)
            ? s.categories.map((x) => (x.id === c.id ? c : x))
            : [...s.categories, c],
        })),
      deleteCategory: (id) =>
        set((s) => {
          const remove = new Set([id, ...s.categories.filter((c) => c.parentId === id).map((c) => c.id)]);
          return {
            categories: s.categories.filter((c) => !remove.has(c.id)),
            products: s.products.map((p) => ({
              ...p,
              categories: p.categories.filter((c) => !remove.has(c)),
            })),
          };
        }),
      moveCategory: (id, dir) =>
        set((s) => {
          const cat = s.categories.find((c) => c.id === id);
          if (!cat) return s;
          const siblings = s.categories
            .filter((c) => c.parentId === cat.parentId)
            .sort((a, b) => a.order - b.order);
          const i = siblings.findIndex((c) => c.id === id);
          const j = i + dir;
          if (j < 0 || j >= siblings.length) return s;
          [siblings[i], siblings[j]] = [siblings[j], siblings[i]];
          const order = new Map(siblings.map((c, k) => [c.id, k]));
          return {
            categories: s.categories.map((c) =>
              order.has(c.id) ? { ...c, order: order.get(c.id)! } : c
            ),
          };
        }),

      saveBanner: (b) =>
        set((s) => ({
          banners: s.banners.some((x) => x.id === b.id)
            ? s.banners.map((x) => (x.id === b.id ? b : x))
            : [...s.banners, b],
        })),
      deleteBanner: (id) => set((s) => ({ banners: s.banners.filter((b) => b.id !== id) })),

      updateSettings: (patch) => set((s) => ({ settings: { ...s.settings, ...patch } })),
      saveShippingRate: (r) =>
        set((s) => ({
          shippingRates: s.shippingRates.some((x) => x.id === r.id)
            ? s.shippingRates.map((x) => (x.id === r.id ? r : x))
            : [...s.shippingRates, r],
        })),
      deleteShippingRate: (id) =>
        set((s) => ({ shippingRates: s.shippingRates.filter((r) => r.id !== id) })),
      saveCarrier: (c) =>
        set((s) => ({
          carriers: s.carriers.some((x) => x.id === c.id)
            ? s.carriers.map((x) => (x.id === c.id ? c : x))
            : [...s.carriers, c],
        })),
      deleteCarrier: (id) => set((s) => ({ carriers: s.carriers.filter((c) => c.id !== id) })),

      placeOrder: ({ idempotencyKey, customer, lines, acceptedTerms }) => {
        const s = get();
        // Prevención de pedidos duplicados (recargas / doble clic)
        const existing = s.orders.find((o) => o.idempotencyKey === idempotencyKey);
        if (existing) return { ok: true, order: existing, duplicate: true };

        if (!acceptedTerms) return { ok: false, error: "Debes aceptar las condiciones de compra." };
        if (!lines.length) return { ok: false, error: "Tu carrito está vacío." };

        // Verificación de inventario por variante
        const problems: { variantId: string; available: number }[] = [];
        const items = lines.map((l) => {
          const p = s.products.find((x) => x.id === l.productId && x.active);
          const v = p?.variants.find((x) => x.id === l.variantId);
          if (!p || !v || v.stock < l.quantity) {
            problems.push({ variantId: l.variantId, available: v && p ? v.stock : 0 });
          }
          return { p, v, l };
        });
        if (problems.length)
          return {
            ok: false,
            error: "Algunos productos ya no tienen las unidades solicitadas. Revisa tu carrito.",
            problems,
          };

        const orderItems = items.map(({ p, v, l }) => ({
          productId: p!.id,
          variantId: v!.id,
          name: p!.name,
          brand: brandOf(p!),
          reference: p!.reference,
          size: v!.size,
          color: v!.color,
          quantity: l.quantity,
          unitPrice: p!.price,
          compareAtPrice: p!.compareAtPrice,
          image: imagesOf(p!)[0],
          kind: p!.kind,
          colorHex: p!.colors.find((c) => c.name === v!.color)?.hex,
        }));
        const subtotal = orderItems.reduce((t, i) => t + i.unitPrice * i.quantity, 0);
        const discount = orderItems.reduce(
          (t, i) =>
            t + (i.compareAtPrice && i.compareAtPrice > i.unitPrice ? (i.compareAtPrice - i.unitPrice) * i.quantity : 0),
          0
        );
        const rate = findShippingRate(s.shippingRates, customer.department, customer.city);
        const shipping = rate ? rate.price : null;
        const now = new Date().toISOString();

        const order: Order = {
          id: uid("o_"),
          number: orderNumber(s.orders),
          idempotencyKey,
          createdAt: now,
          customer,
          items: orderItems,
          subtotal,
          discount,
          shipping,
          total: subtotal + (shipping ?? 0),
          paymentMethod: "contraentrega",
          status: "nuevo",
          history: [{ at: now, status: "nuevo", note: "Pedido registrado desde la tienda online" }],
          paymentReceived: false,
          carrier: rate?.carrier || undefined,
          acceptedTermsAt: now,
        };

        // Descontar inventario
        const dec = new Map(orderItems.map((i) => [i.variantId, i.quantity]));
        set({
          orders: [order, ...s.orders],
          products: s.products.map((p) =>
            p.variants.some((v) => dec.has(v.id))
              ? {
                  ...p,
                  soldCount: p.soldCount + p.variants.reduce((t, v) => t + (dec.get(v.id) ?? 0), 0),
                  variants: p.variants.map((v) =>
                    dec.has(v.id) ? { ...v, stock: v.stock - dec.get(v.id)! } : v
                  ),
                }
              : p
          ),
        });
        return { ok: true, order, duplicate: false };
      },

      updateOrder: (id, patch, note) =>
        set((s) => {
          const o = s.orders.find((x) => x.id === id);
          if (!o) return s;
          const next: Order = { ...o, ...patch };
          let products = s.products;
          if (patch.status && patch.status !== o.status) {
            next.history = [...o.history, { at: new Date().toISOString(), status: patch.status, note }];
            if (patch.status === "entregado") {
              next.paymentReceived = true; // "Entregado y pagado"
              next.deliveredAt = patch.deliveredAt ?? o.deliveredAt ?? new Date().toISOString().slice(0, 10);
            }
            // Devolver unidades al inventario una sola vez
            if (RESTOCK_STATUSES.includes(patch.status) && !o.stockReturned) {
              const inc = new Map(o.items.map((i) => [i.variantId, i.quantity]));
              products = s.products.map((p) => ({
                ...p,
                variants: p.variants.map((v) =>
                  inc.has(v.id) ? { ...v, stock: v.stock + inc.get(v.id)! } : v
                ),
              }));
              next.stockReturned = true;
            }
          } else if (note) {
            next.history = [...o.history, { at: new Date().toISOString(), status: next.status, note }];
          }
          return { orders: s.orders.map((x) => (x.id === id ? next : x)), products };
        }),

      subscribe: (email) => {
        const e = email.trim().toLowerCase();
        if (get().subscribers.some((x) => x.email === e)) return false;
        set((s) => ({ subscribers: [...s.subscribers, { email: e, createdAt: new Date().toISOString() }] }));
        return true;
      },

      resetDemo: () => set(initialData()),
    }),
    {
      name: "kova-shop",
      version: 1,
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      // Conserva valores nuevos de configuración al cargar datos guardados con una versión anterior
      merge: (persisted, current) => {
        const p = (persisted ?? {}) as Partial<ShopState> & { seedIds?: string[] };
        // Los productos de carpeta (public/productos/<MARCA>/<VERSIÓN>/producto.json) mandan desde el archivo:
        // - carpeta nueva → aparece; carpeta borrada → desaparece;
        // - producto.json cambió → se toman los datos nuevos;
        // - sin cambios → se conserva el inventario y el estado activo de este navegador (pedidos, ajustes).
        // Un producto borrado desde el panel no vuelve a aparecer (queda registrado en seedIds).
        let products = current.products;
        if (p.products) {
          const seen = p.seedIds ?? [];
          const saved = new Map(p.products.map((x) => [x.id, x]));
          const folder = current.products.filter((sp) => sp.source === "carpeta");
          const fromFolders = folder.flatMap((fp) => {
            const prev = saved.get(fp.id);
            if (!prev) return seen.includes(fp.id) ? [] : [fp];
            if (prev.fileStamp !== fp.fileStamp) return [fp];
            return [
              {
                ...fp,
                active: prev.active,
                variants: fp.variants.map((v) => ({ ...v, stock: prev.variants.find((pv) => pv.id === v.id)?.stock ?? v.stock })),
              },
            ];
          });
          const others = p.products.filter((x) => x.source !== "carpeta" && !folder.some((fp) => fp.id === x.id));
          products = [...fromFolders, ...others];
        }
        // Configuración, banners y envíos siempre vienen de config/*.json, no de lo guardado en el navegador.
        const fromFile = Object.fromEntries(FILE_SETTING_KEYS.map((k) => [k, current.settings[k]]));
        return {
          ...current,
          ...p,
          products,
          settings: { ...current.settings, ...(p.settings ?? {}), ...fromFile },
          banners: current.banners,
          shippingRates: current.shippingRates,
          carriers: current.carriers,
        };
      },
      partialize: (s) => ({
        products: s.products,
        categories: s.categories,
        banners: s.banners,
        settings: s.settings,
        shippingRates: s.shippingRates,
        carriers: s.carriers,
        orders: s.orders,
        subscribers: s.subscribers,
        // ids del catálogo base ya conocidos por este navegador (ver merge)
        seedIds: seedProducts().map((sp) => sp.id),
      }),
    }
  )
);
