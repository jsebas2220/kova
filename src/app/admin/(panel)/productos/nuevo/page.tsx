"use client";

import Link from "next/link";
import { useState } from "react";
import { ArrowLeft } from "lucide-react";
import { PageHeader } from "@/components/admin/ui";
import { ProductForm, emptyProduct } from "@/components/admin/ProductForm";

export default function NewProduct() {
  const [initial] = useState(emptyProduct);
  return (
    <>
      <Link href="/admin/productos" className="mb-3 inline-flex items-center gap-1 text-sm text-neutral-500 hover:text-black"><ArrowLeft className="h-4 w-4" /> Productos</Link>
      <PageHeader title="Nuevo producto" />
      <ProductForm initial={initial} isNew />
    </>
  );
}
