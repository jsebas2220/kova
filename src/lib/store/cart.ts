"use client";

import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { safeStorage } from "./storage";

export interface CartLine {
  productId: string;
  variantId: string;
  quantity: number;
}

interface CartState {
  lines: CartLine[];
  drawerOpen: boolean;
  /** Clave de idempotencia del checkout en curso (evita pedidos duplicados). */
  checkoutKey: string | null;
  add: (line: CartLine, max: number) => void;
  setQuantity: (variantId: string, qty: number) => void;
  changeVariant: (oldVariantId: string, newVariantId: string) => void;
  remove: (variantId: string) => void;
  clear: () => void;
  openDrawer: () => void;
  closeDrawer: () => void;
  ensureCheckoutKey: () => string;
  resetCheckoutKey: () => void;
}

export const useCart = create<CartState>()(
  persist(
    (set, get) => ({
      lines: [],
      drawerOpen: false,
      checkoutKey: null,
      add: (line, max) =>
        set((s) => {
          const found = s.lines.find((l) => l.variantId === line.variantId);
          const lines = found
            ? s.lines.map((l) =>
                l.variantId === line.variantId
                  ? { ...l, quantity: Math.min(max, l.quantity + line.quantity) }
                  : l
              )
            : [...s.lines, { ...line, quantity: Math.min(max, line.quantity) }];
          return { lines, drawerOpen: true };
        }),
      setQuantity: (variantId, qty) =>
        set((s) => ({
          lines:
            qty <= 0
              ? s.lines.filter((l) => l.variantId !== variantId)
              : s.lines.map((l) => (l.variantId === variantId ? { ...l, quantity: qty } : l)),
        })),
      changeVariant: (oldId, newId) =>
        set((s) => {
          const old = s.lines.find((l) => l.variantId === oldId);
          if (!old || oldId === newId) return s;
          const existing = s.lines.find((l) => l.variantId === newId);
          const rest = s.lines.filter((l) => l.variantId !== oldId && l.variantId !== newId);
          return {
            lines: [
              ...rest,
              { ...old, variantId: newId, quantity: old.quantity + (existing?.quantity ?? 0) },
            ],
          };
        }),
      remove: (variantId) => set((s) => ({ lines: s.lines.filter((l) => l.variantId !== variantId) })),
      clear: () => set({ lines: [] }),
      openDrawer: () => set({ drawerOpen: true }),
      closeDrawer: () => set({ drawerOpen: false }),
      ensureCheckoutKey: () => {
        const k = get().checkoutKey;
        if (k) return k;
        const nk = crypto.randomUUID();
        set({ checkoutKey: nk });
        return nk;
      },
      resetCheckoutKey: () => set({ checkoutKey: null }),
    }),
    {
      name: "kova-cart",
      storage: createJSONStorage(() => safeStorage),
      skipHydration: true,
      partialize: (s) => ({ lines: s.lines, checkoutKey: s.checkoutKey }),
    }
  )
);

interface FavState {
  ids: string[];
  toggle: (id: string) => void;
}

export const useFavorites = create<FavState>()(
  persist(
    (set) => ({
      ids: [],
      toggle: (id) =>
        set((s) => ({ ids: s.ids.includes(id) ? s.ids.filter((x) => x !== id) : [...s.ids, id] })),
    }),
    { name: "kova-favs", storage: createJSONStorage(() => safeStorage), skipHydration: true }
  )
);
