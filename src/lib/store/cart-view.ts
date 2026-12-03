"use client";

import { useMemo } from "react";
import { useShop } from "./shop";
import { useCart } from "./cart";
import type { Product, Variant } from "../types";

export interface CartItemView {
  product: Product;
  variant: Variant;
  quantity: number;
  unitPrice: number;
  lineTotal: number;
  lineDiscount: number;
  colorHex?: string;
  /** Unidades disponibles de la variante. */
  available: number;
}

export function useCartView() {
  const lines = useCart((s) => s.lines);
  const products = useShop((s) => s.products);

  return useMemo(() => {
    const items: CartItemView[] = [];
    const missing: string[] = [];
    for (const l of lines) {
      const product = products.find((p) => p.id === l.productId && p.active);
      const variant = product?.variants.find((v) => v.id === l.variantId);
      if (!product || !variant) {
        missing.push(l.variantId);
        continue;
      }
      const lineDiscount =
        product.compareAtPrice && product.compareAtPrice > product.price
          ? (product.compareAtPrice - product.price) * l.quantity
          : 0;
      items.push({
        product,
        variant,
        quantity: l.quantity,
        unitPrice: product.price,
        lineTotal: product.price * l.quantity,
        lineDiscount,
        colorHex: product.colors.find((c) => c.name === variant.color)?.hex,
        available: variant.stock,
      });
    }
    const subtotal = items.reduce((t, i) => t + i.lineTotal, 0);
    const discount = items.reduce((t, i) => t + i.lineDiscount, 0);
    const count = items.reduce((t, i) => t + i.quantity, 0);
    const hasStockIssues = items.some((i) => i.quantity > i.available);
    return { items, missing, subtotal, discount, count, hasStockIssues };
  }, [lines, products]);
}
