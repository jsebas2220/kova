import type { Metadata } from "next";
import { Suspense } from "react";
import { CatalogView } from "@/components/catalog/CatalogView";
import { seedCategories } from "@/lib/seed/categories";
import { categoryFromPath } from "@/lib/catalog";

export async function generateMetadata(props: PageProps<"/tienda/[[...slug]]">): Promise<Metadata> {
  const { slug = [] } = await props.params;
  const path = `/tienda${slug.length ? "/" + slug.join("/") : ""}`;
  if (slug[0] === "ofertas") {
    return {
      title: "Ofertas en ropa, tenis y accesorios",
      description: "Ofertas especiales KOVA en tenis urbanos, ropa deportiva, gorras, bolsos y riñoneras. Paga contraentrega en Colombia.",
      alternates: { canonical: path },
    };
  }
  const cats = seedCategories();
  const cat = slug.length ? categoryFromPath(cats, slug) : undefined;
  if (!cat) {
    return {
      title: "Tienda online: ropa, tenis y accesorios",
      description: "Compra ropa, tenis urbanos, ropa deportiva, gorras, bolsos, riñoneras y accesorios de moda en KOVA. Envíos en Colombia y pago contraentrega.",
      alternates: { canonical: path },
    };
  }
  const parent = cat.parentId ? cats.find((c) => c.id === cat.parentId) : undefined;
  const name = parent ? `${cat.name} para ${parent.name.toLowerCase()}` : cat.name;
  return {
    title: `${name} | Tienda online Colombia`,
    description: `Compra ${name.toLowerCase()} en KOVA. Moda urbana y deportiva con envíos a toda Colombia según cobertura. Paga contraentrega cuando recibas tu pedido.`,
    alternates: { canonical: path },
    openGraph: { title: `${name} | KOVA`, url: path },
  };
}

export default function TiendaPage(props: PageProps<"/tienda/[[...slug]]">) {
  return (
    <Suspense fallback={<div className="container-k py-24 text-center text-neutral-400">Cargando productos…</div>}>
      <Catalog params={props.params} />
    </Suspense>
  );
}

async function Catalog({ params }: Pick<PageProps<"/tienda/[[...slug]]">, "params">) {
  const { slug = [] } = await params;
  return <CatalogView slugs={slug} />;
}
