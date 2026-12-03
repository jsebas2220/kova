"use client";

import Link from "next/link";
import { Heart } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useFavorites } from "@/lib/store/cart";
import { useHydrated } from "@/lib/store/hydration";
import { ProductCard } from "@/components/product/ProductCard";

export default function FavoritesPage() {
  const hydrated = useHydrated();
  const ids = useFavorites((s) => s.ids);
  const products = useShop((s) => s.products).filter((p) => p.active && ids.includes(p.id));

  if (!hydrated) return <div className="container-k py-32 text-center text-neutral-400">Cargando…</div>;
  return (
    <div className="container-k py-10">
      <h1 className="font-display text-4xl font-extrabold uppercase sm:text-5xl">Favoritos <span className="text-xl text-neutral-400">({products.length})</span></h1>
      {products.length === 0 ? (
        <div className="mt-10 flex flex-col items-center rounded-2xl bg-kova-sand py-16 text-center">
          <Heart className="h-12 w-12 text-neutral-300" />
          <p className="mt-4 text-neutral-600">Aún no tienes favoritos. Toca el corazón en los productos que te gusten.</p>
          <Link href="/tienda" className="btn-primary mt-6">Explorar productos</Link>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-2 gap-x-3 gap-y-8 sm:gap-x-5 md:grid-cols-3 lg:grid-cols-4">
          {products.map((p) => <ProductCard key={p.id} product={p} />)}
        </div>
      )}
    </div>
  );
}
