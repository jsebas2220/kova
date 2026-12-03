import type { Metadata } from "next";
import { Suspense } from "react";
import { ProductDetail } from "@/components/product/ProductDetail";
import { seedProducts } from "@/lib/seed/products";
import { SITE } from "@/lib/config/site";
import { totalStock } from "@/lib/format";
import { brandOf, imagesOf } from "@/lib/product-media";

// Los productos del catálogo inicial se prerenderizan para SEO.
// Los creados desde el panel se resuelven en el navegador (modo sin backend).
export function generateStaticParams() {
  return seedProducts().map((p) => ({ slug: p.slug }));
}

export async function generateMetadata(props: PageProps<"/producto/[slug]">): Promise<Metadata> {
  const { slug } = await props.params;
  const p = seedProducts().find((x) => x.slug === slug);
  if (!p) return { title: "Producto" };
  const title = `${brandOf(p) !== "KOVA" ? brandOf(p) + " " : ""}${p.name} - Ref. ${p.reference}`;
  return {
    title,
    description: `${p.description} Compra en KOVA y paga contraentrega en Colombia.`.slice(0, 160),
    alternates: { canonical: `/producto/${p.slug}` },
    openGraph: { type: "website", title: `${p.name} | KOVA`, description: p.description, url: `/producto/${p.slug}` },
  };
}

export default function ProductPage(props: PageProps<"/producto/[slug]">) {
  return (
    <Suspense fallback={<div className="container-k min-h-[70vh] py-10" aria-busy="true" />}>
      <ProductContent params={props.params} />
    </Suspense>
  );
}

async function ProductContent({ params }: { params: PageProps<"/producto/[slug]">["params"] }) {
  const { slug } = await params;
  const p = seedProducts().find((x) => x.slug === slug);
  const ld = p && {
    "@context": "https://schema.org",
    "@type": "Product",
    name: p.name,
    sku: p.reference,
    description: p.description,
    brand: { "@type": "Brand", name: brandOf(p) },
    image: imagesOf(p).length ? imagesOf(p).map((i) => (i.startsWith("/") ? SITE.url + i : i)) : [`${SITE.url}/brand/kova-logo.png`],
    color: p.colors.map((c) => c.name).join(", "),
    material: p.materials,
    offers: {
      "@type": "Offer",
      url: `${SITE.url}/producto/${p.slug}`,
      priceCurrency: "COP",
      price: p.price,
      availability: totalStock(p) > 0 ? "https://schema.org/InStock" : "https://schema.org/OutOfStock",
      itemCondition: "https://schema.org/NewCondition",
      seller: { "@type": "Organization", name: "KOVA" },
    },
  };
  return (
    <>
      {ld && <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(ld) }} />}
      <ProductDetail slug={slug} />
    </>
  );
}
