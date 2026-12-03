"use client";

import Link from "next/link";
import { use } from "react";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm } from "@/components/admin/ProductForm";

export default function EditProduct({ params }: { params: Promise<{ id: string }> }) {
  const { id } = use(params);
  const product = useShop((s) => s.products.find((p) => p.id === id));
  if (!product) return <p>Producto no encontrado. <Link href="/admin/productos" className="underline">Volver</Link></p>;
  return (
    <>
      <Link href="/admin/productos" className="mb-3 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-black"><ArrowLeft className="h-4 w-4" /> Productos</Link>
      <PageHeader
        title={product.name}
        subtitle={`Ref. ${product.reference}`}
        actions={<Link href={`/producto/${product.slug}`} target="_blank" className="btn-outline px-4 py-2"><ExternalLink className="h-4 w-4" /> Ver en tienda</Link>}
      />
      <ProductForm key={product.id} initial={product} />
    </>
  );
}
