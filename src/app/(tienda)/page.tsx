"use client";

import { useMemo } from "react";
import { useShop } from "@/lib/store/shop";
import { COLLECTIONS, filterProducts } from "@/lib/catalog";
import { HOME_CATEGORY_ORDER } from "@/lib/seed/categories";
import { Hero } from "@/components/home/Hero";
import {
  Benefits,
  CategoryCards,
  CodBanner,
  InstagramSection,
  ProductGrid,
  ProductRail,
  PromoBanner,
} from "@/components/home/Sections";

export default function HomePage() {
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const banners = useShop((s) => s.banners);
  const settings = useShop((s) => s.settings);

  const hero = banners.filter((b) => b.placement === "hero" && b.visible).sort((a, b) => a.order - b.order);
  const promos = banners.filter((b) => b.placement === "promo" && b.visible).sort((a, b) => a.order - b.order);

  const homeCats = useMemo(() => {
    const rank = (id: string) => {
      const i = HOME_CATEGORY_ORDER.indexOf(id);
      return i < 0 ? 999 : i;
    };
    return categories.filter((c) => c.showInHome).sort((a, b) => rank(a.id) - rank(b.id) || a.order - b.order);
  }, [categories]);

  const col = (slug: string, n = 8) =>
    filterProducts(products, categories, { collection: slug, sort: slug === "mas-vendidos" ? "vendidos" : "recientes" }).slice(0, n);

  const featured = useMemo(() => {
    const active = products.filter((p) => p.active);
    const picked = [
      ...active.filter((p) => p.tags.includes("mas-vendido")),
      ...active.filter((p) => p.tags.includes("nuevo")),
      ...active.filter((p) => p.tags.includes("oferta")),
    ];
    return Array.from(new Map(picked.map((p) => [p.id, p])).values()).slice(0, 8);
  }, [products]);

  const name = (slug: string) => COLLECTIONS.find((c) => c.slug === slug)!.name;
  const link = (slug: string) => (slug === "ofertas" ? "/tienda/ofertas" : `/tienda?coleccion=${slug}`);

  return (
    <>
      <Hero banners={hero} />
      <CategoryCards categories={homeCats} all={categories} />
      <ProductGrid products={featured} title="Productos destacados" eyebrow="Lo mejor de KOVA" href="/tienda" />
      {promos[0] && (
        <div className="container-k py-6">
          <PromoBanner banner={promos[0]} index={0} tall />
        </div>
      )}
      <ProductRail products={col("nueva")} title={name("nueva")} eyebrow="Recién llegados" href={link("nueva")} />
      <ProductRail products={col("mas-vendidos")} title={name("mas-vendidos")} eyebrow="Favoritos de la comunidad" href="/tienda?orden=vendidos" />
      <CodBanner />
      <ProductRail products={col("tendencias")} title={name("tendencias")} href={link("tendencias")} />
      <ProductRail products={col("urbana")} title={name("urbana")} href={link("urbana")} />
      {promos.length > 1 && (
        <div className="container-k grid gap-4 py-6 md:grid-cols-2">
          {promos.slice(1, 3).map((b, i) => (
            <PromoBanner key={b.id} banner={b} index={i + 1} />
          ))}
        </div>
      )}
      <ProductRail products={col("deportiva")} title={name("deportiva")} href={link("deportiva")} />
      <ProductRail products={col("recomendados")} title={name("recomendados")} eyebrow="Para ti" href={link("recomendados")} />
      <ProductRail products={col("ofertas")} title={name("ofertas")} eyebrow="Precios especiales" href={link("ofertas")} />
      <Benefits />
      <InstagramSection images={settings.instagramImages} url={settings.instagramUrl} user={settings.instagramUser} />
    </>
  );
}
