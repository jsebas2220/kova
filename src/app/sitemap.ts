import type { MetadataRoute } from "next";
import { SITE } from "@/lib/config/site";
import { seedCategories } from "@/lib/seed/categories";
import { seedProducts } from "@/lib/seed/products";
import { categoryPath } from "@/lib/catalog";
import { INFO_PAGES } from "@/lib/content/pages";

// Al conectar el backend, generar este listado desde la base de datos.
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();
  const cats = seedCategories();
  return [
    { url: SITE.url, lastModified: now, changeFrequency: "daily", priority: 1 },
    { url: `${SITE.url}/tienda`, lastModified: now, changeFrequency: "daily", priority: 0.9 },
    { url: `${SITE.url}/tienda/ofertas`, lastModified: now, changeFrequency: "daily", priority: 0.8 },
    ...cats.map((c) => ({
      url: SITE.url + categoryPath(cats, c),
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: c.parentId ? 0.7 : 0.8,
    })),
    ...seedProducts().map((p) => ({
      url: `${SITE.url}/producto/${p.slug}`,
      lastModified: now,
      changeFrequency: "weekly" as const,
      priority: 0.7,
    })),
    ...INFO_PAGES.map((p) => ({ url: `${SITE.url}/info/${p.slug}`, changeFrequency: "yearly" as const, priority: 0.3 })),
  ];
}
