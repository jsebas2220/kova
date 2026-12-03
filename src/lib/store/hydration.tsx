"use client";

import { useEffect, useSyncExternalStore } from "react";
import { create } from "zustand";
import { useShop } from "./shop";
import { useCart, useFavorites } from "./cart";

const useHydrationFlag = create<{ done: boolean }>(() => ({ done: false }));

/** Carga los datos guardados en el navegador después del primer render (evita errores de hidratación). */
export function StoreHydrator() {
  useEffect(() => {
    Promise.all([
      useShop.persist.rehydrate(),
      useCart.persist.rehydrate(),
      useFavorites.persist.rehydrate(),
    ]).then(() => useHydrationFlag.setState({ done: true }));

    // Sincroniza entre pestañas abiertas
    const onStorage = (e: StorageEvent) => {
      if (e.key === "kova-shop") useShop.persist.rehydrate();
      if (e.key === "kova-cart") useCart.persist.rehydrate();
      if (e.key === "kova-favs") useFavorites.persist.rehydrate();
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);
  return null;
}

/** true cuando los datos del navegador ya fueron cargados. */
export function useHydrated() {
  return useSyncExternalStore(
    useHydrationFlag.subscribe,
    () => useHydrationFlag.getState().done,
    () => false
  );
}
