"use client";

import type { StateStorage } from "zustand/middleware";

/** localStorage con manejo de errores (cuota llena, modo privado, SSR). */
export const safeStorage: StateStorage = {
  getItem: (name) => {
    try {
      return typeof window === "undefined" ? null : window.localStorage.getItem(name);
    } catch {
      return null;
    }
  },
  setItem: (name, value) => {
    try {
      window.localStorage.setItem(name, value);
    } catch (e) {
      console.error("No se pudo guardar en el navegador", e);
      window.dispatchEvent(
        new CustomEvent("kova:storage-error", {
          detail:
            "No hay espacio para guardar los cambios en este navegador. Reduce el tamaño o la cantidad de imágenes subidas.",
        })
      );
    }
  },
  removeItem: (name) => {
    try {
      window.localStorage.removeItem(name);
    } catch {
      /* ignorar */
    }
  },
};
