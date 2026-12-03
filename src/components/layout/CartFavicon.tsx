"use client";

import { useEffect, useRef } from "react";
import { useCartView } from "@/lib/store/cart-view";
import { useHydrated } from "@/lib/store/hydration";

const SIZE = 64;
const ICON_SRC = "/brand/kova-icon.png";
let currentHref: string | null = null;

function applyFavicon() {
  const h = currentHref;
  if (!h) return;
  let own = document.getElementById("kova-cart-favicon") as HTMLLinkElement | null;
  if (!own) {
    own = document.createElement("link");
    own.id = "kova-cart-favicon";
    own.rel = "icon";
    own.type = "image/png";
    own.sizes = "64x64";
  }
  if (own.href !== h) own.href = h;
  document.head.querySelectorAll<HTMLLinkElement>('link[rel~="icon"]').forEach((l) => {
    if (l !== own && l.href !== h) l.href = h;
  });
  // Siempre al final del <head>: los navegadores usan el último ícono declarado
  if (document.head.lastElementChild !== own) document.head.appendChild(own);
}


/**
 * Ícono de la pestaña con el contador del carrito (igual al del encabezado).
 * Muestra 0 cuando el carrito está vacío y 99+ por encima de 99.
 */
export function CartFavicon() {
  const hydrated = useHydrated();
  const { count } = useCartView();
  const img = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    if (!hydrated) return;
    let cancelled = false;

    const draw = (base: HTMLImageElement) => {
      const canvas = document.createElement("canvas");
      canvas.width = canvas.height = SIZE;
      const ctx = canvas.getContext("2d");
      if (!ctx) return;
      ctx.drawImage(base, 0, 0, SIZE, SIZE);

      const label = count > 99 ? "99+" : String(count);
      const r = label.length > 2 ? 17 : 15;
      const cx = SIZE - r - 1;
      const cy = SIZE - r - 1;
      // Círculo dorado con borde negro (colores del logo)
      ctx.beginPath();
      ctx.arc(cx, cy, r, 0, Math.PI * 2);
      ctx.fillStyle = "#cdaa73";
      ctx.fill();
      ctx.lineWidth = 3;
      ctx.strokeStyle = "#000000";
      ctx.stroke();
      ctx.fillStyle = "#000000";
      ctx.font = `bold ${label.length > 2 ? 15 : label.length > 1 ? 19 : 22}px Arial, sans-serif`;
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(label, cx, cy + 1);

      currentHref = canvas.toDataURL("image/png");
      applyFavicon();
    };

    if (img.current?.complete) draw(img.current);
    else {
      const base = new Image();
      base.onload = () => {
        if (cancelled) return;
        img.current = base;
        draw(base);
      };
      base.src = ICON_SRC;
    }
    return () => {
      cancelled = true;
    };
  }, [count, hydrated]);

  // Mantiene el ícono aunque Next.js vuelva a escribir las etiquetas <link rel="icon">
  useEffect(() => {
    const obs = new MutationObserver(() => applyFavicon());
    obs.observe(document.head, { childList: true, subtree: true, attributes: true, attributeFilter: ["href"] });
    return () => obs.disconnect();
  }, []);

  return null;
}
