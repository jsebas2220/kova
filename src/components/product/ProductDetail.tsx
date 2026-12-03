"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import { Check, ChevronRight, Heart, Minus, Plus, Ruler, Truck, Wallet } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useCart, useFavorites } from "@/lib/store/cart";
import { useHydrated } from "@/lib/store/hydration";
import { relatedProducts, requiresSize, sortProducts } from "@/lib/catalog";
import { discountPercent, formatCOP, totalStock } from "@/lib/format";
import { waProduct } from "@/lib/whatsapp";
import { SITE } from "@/lib/config/site";
import { Gallery } from "./Gallery";
import { brandOf } from "@/lib/product-media";
import { VariantPicker } from "./VariantPicker";
import { SizeGuide } from "./SizeGuide";
import { ProductRail } from "../home/Sections";
import { WhatsAppIcon, WhatsAppLink } from "../layout/WhatsAppButton";

export function ProductDetail({ slug }: { slug: string }) {
  const products = useShop((s) => s.products);
  const hydrated = useHydrated();
  const product = products.find((p) => p.slug === slug && p.active);

  if (!product) {
    // Antes de cargar los datos del navegador puede no existir un producto creado en el panel.
    if (!hydrated) return <div className="container-k py-32 text-center text-neutral-400">Cargando…</div>;
    return (
      <div className="container-k py-24 text-center">
        <h1 className="font-display text-4xl font-bold uppercase">Producto no disponible</h1>
        <p className="mt-2 text-neutral-600">Es posible que se haya agotado o ya no esté en el catálogo.</p>
        <Link href="/tienda" className="btn-primary mt-6">Ver productos</Link>
      </div>
    );
  }
  return <Detail key={product.id} productId={product.id} />;
}

function Detail({ productId }: { productId: string }) {
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const product = products.find((p) => p.id === productId)!;
  const router = useRouter();
  const add = useCart((s) => s.add);
  const fav = useFavorites((s) => s.ids.includes(product.id));
  const toggleFav = useFavorites((s) => s.toggle);

  const needSize = requiresSize(product);
  const [color, setColor] = useState<string | null>(product.colors.length === 1 ? product.colors[0].name : null);
  const [size, setSize] = useState<string | null>(needSize ? null : product.sizes[0]);
  const [qty, setQty] = useState(1);
  const [tried, setTried] = useState(false);
  const [guide, setGuide] = useState(false);
  const [added, setAdded] = useState(false);

  const variant = product.variants.find((v) => v.color === color && v.size === size);
  const off = discountPercent(product);
  const stockAll = totalStock(product);
  const colorHex = product.colors.find((c) => c.name === color)?.hex ?? product.colors[0]?.hex;
  const max = variant?.stock ?? 0;
  const low = useShop((s) => s.settings.lowStockThreshold);

  const related = useMemo(() => relatedProducts(products, product, 8), [products, product]);
  const recommended = useMemo(
    () => sortProducts(products.filter((p) => p.active && p.id !== product.id && !related.includes(p)), "vendidos").slice(0, 8),
    [products, product, related]
  );
  const mainCat = categories.find((c) => product.categories.includes(c.id) && c.parentId);
  const parentCat = mainCat && categories.find((c) => c.id === mainCat.parentId);

  const commit = () => {
    setTried(true);
    if (!color || !size || !variant || variant.stock < 1) return false;
    add({ productId: product.id, variantId: variant.id, quantity: Math.min(qty, variant.stock) }, variant.stock);
    return true;
  };

  const url = `${SITE.url}/producto/${product.slug}`;

  return (
    <>
      <div className="container-k py-6">
        <nav aria-label="Ruta" className="mb-5 flex flex-wrap items-center gap-1 text-xs text-neutral-500">
          <Link href="/" className="hover:text-black">Inicio</Link>
          <ChevronRight className="h-3 w-3" />
          {parentCat && (
            <>
              <Link href={`/tienda/${parentCat.slug}`} className="hover:text-black">{parentCat.name}</Link>
              <ChevronRight className="h-3 w-3" />
              <Link href={`/tienda/${parentCat.slug}/${mainCat!.slug}`} className="hover:text-black">{mainCat!.name}</Link>
              <ChevronRight className="h-3 w-3" />
            </>
          )}
          <span className="text-black">{product.name}</span>
        </nav>

        <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr] lg:gap-14">
          <Gallery key={color ?? ""} product={product} colorHex={colorHex} colorName={color} />

          <div className="lg:sticky lg:top-24 lg:self-start">
            <div className="flex flex-wrap gap-1.5">
              {product.tags.includes("nuevo") && <span className="rounded bg-black px-2 py-0.5 text-[10px] font-bold text-white">NUEVO</span>}
              {product.tags.includes("mas-vendido") && <span className="rounded bg-kova-gold px-2 py-0.5 text-[10px] font-bold">MÁS VENDIDO</span>}
              {off > 0 && <span className="rounded bg-red-600 px-2 py-0.5 text-[10px] font-bold text-white">OFERTA -{off}%</span>}
            </div>
            <p className="mt-3 text-xs font-bold uppercase tracking-[0.2em] text-kova-gold-dark">{brandOf(product)}</p>
            <h1 className="font-display mt-1 text-4xl font-extrabold uppercase leading-none sm:text-5xl">{product.name}</h1>
            <p className="mt-2 text-sm text-neutral-500">Ref. {product.reference}</p>
            <div className="mt-4 flex items-baseline gap-3">
              <span className="text-2xl font-bold">{formatCOP(product.price)}</span>
              {off > 0 && (
                <>
                  <span className="text-neutral-400 line-through">{formatCOP(product.compareAtPrice!)}</span>
                  <span className="text-sm font-semibold text-red-600">Ahorras {formatCOP(product.compareAtPrice! - product.price)}</span>
                </>
              )}
            </div>

            <div className="mt-5 flex items-center gap-3 rounded-lg bg-black px-4 py-3 text-white">
              <Wallet className="h-5 w-5 shrink-0 text-kova-gold" />
              <p className="text-sm font-bold uppercase tracking-wide">Paga cuando recibas tu pedido</p>
            </div>

            <div className="mt-6">
              <VariantPicker
                product={product}
                color={color}
                size={size}
                onColor={(c) => {
                  setColor(c);
                  setQty(1);
                  if (size && needSize && !product.variants.some((v) => v.color === c && v.size === size && v.stock > 0)) setSize(null);
                }}
                onSize={(s) => { setSize(s); setQty(1); }}
                showErrors={tried}
              />
              {needSize && (
                <button onClick={() => setGuide(true)} className="mt-3 flex items-center gap-1.5 text-sm underline underline-offset-4">
                  <Ruler className="h-4 w-4" /> Guía de tallas
                </button>
              )}
            </div>

            <div className="mt-6 flex items-center gap-4">
              <div className="flex items-center rounded-full border border-neutral-300">
                <button className="grid h-11 w-11 place-items-center disabled:opacity-30" onClick={() => setQty((q) => Math.max(1, q - 1))} disabled={qty <= 1} aria-label="Disminuir cantidad">
                  <Minus className="h-4 w-4" />
                </button>
                <span className="w-8 text-center font-semibold" aria-live="polite">{qty}</span>
                <button className="grid h-11 w-11 place-items-center disabled:opacity-30" onClick={() => setQty((q) => Math.min(max || 1, q + 1))} disabled={!variant || qty >= max} aria-label="Aumentar cantidad">
                  <Plus className="h-4 w-4" />
                </button>
              </div>
              <Availability total={stockAll} variantStock={variant?.stock} low={low} selected={!!variant} />
            </div>

            <div className="mt-6 grid gap-3">
              <div className="flex gap-3">
                <button
                  onClick={() => {
                    if (commit()) { setAdded(true); setTimeout(() => setAdded(false), 2500); }
                  }}
                  disabled={stockAll === 0}
                  className="btn-primary flex-1 py-4"
                >
                  {added ? <><Check className="h-4 w-4" /> Agregado</> : stockAll === 0 ? "Agotado" : "Agregar al carrito"}
                </button>
                <button
                  onClick={() => toggleFav(product.id)}
                  aria-label={fav ? "Quitar de favoritos" : "Agregar a favoritos"}
                  aria-pressed={fav}
                  className="grid w-14 place-items-center rounded-full border border-neutral-300 hover:border-black"
                >
                  <Heart className={`h-5 w-5 ${fav ? "fill-black" : ""}`} />
                </button>
              </div>
              <button
                onClick={() => {
                  if (commit()) {
                    useCart.getState().closeDrawer();
                    router.push("/checkout");
                  }
                }}
                disabled={stockAll === 0}
                className="btn-gold py-4"
              >
                Comprar ahora
              </button>
              <WhatsAppLink
                text={waProduct(product, { color: color ?? undefined, size: needSize ? size ?? undefined : undefined, url })}
                className="btn-outline py-4"
              >
                <WhatsAppIcon className="h-5 w-5 text-[#25D366]" /> Consultar por WhatsApp
              </WhatsAppLink>
            </div>
            {tried && (!color || !size) && (
              <p className="mt-3 text-sm text-red-600" role="alert">
                Selecciona {!color && needSize && !size ? "color y talla" : !color ? "un color" : "una talla"} para continuar.
              </p>
            )}

            <ul className="mt-6 space-y-2 text-sm text-neutral-600">
              <li className="flex items-center gap-2"><Truck className="h-4 w-4" /> Envíos a toda Colombia, sujetos a cobertura.</li>
              <li className="flex items-center gap-2"><Wallet className="h-4 w-4" /> Pago únicamente contraentrega: sin pagos anticipados.</li>
            </ul>

            <div className="mt-8 divide-y divide-neutral-200 border-y border-neutral-200">
              <Accordion title="Descripción" defaultOpen>
                <p>{product.description}</p>
              </Accordion>
              <Accordion title="Características">
                <ul className="list-disc space-y-1 pl-5">
                  {product.features.map((f) => <li key={f}>{f}</li>)}
                </ul>
              </Accordion>
              <Accordion title="Materiales">
                <p>{product.materials}</p>
              </Accordion>
              <Accordion title="Colores y tallas">
                <p>Colores: {product.colors.map((c) => c.name).join(", ")}.</p>
                <p>Tallas: {product.sizes.join(", ")}.</p>
              </Accordion>
              <Accordion title="Envíos y pago">
                <p>Despachamos a toda Colombia según la cobertura de la transportadora. Pagas el valor del pedido al recibirlo. Consulta la <Link href="/info/envios" className="underline">información de envíos</Link> y la política de <Link href="/info/cambios-y-devoluciones" className="underline">cambios y devoluciones</Link>.</p>
              </Accordion>
            </div>
          </div>
        </div>
      </div>

      <ProductRail products={related} title="Productos relacionados" />
      <ProductRail products={recommended} title="Te puede interesar" eyebrow="Recomendados" />
      {guide && <SizeGuide kind={product.kind} onClose={() => setGuide(false)} />}
    </>
  );
}

function Availability({ total, variantStock, low, selected }: { total: number; variantStock?: number; low: number; selected: boolean }) {
  if (total === 0) return <span className="text-sm font-semibold text-red-600">Agotado</span>;
  if (!selected) return <span className="text-sm text-green-700">Disponible</span>;
  if (!variantStock) return <span className="text-sm font-semibold text-red-600">Combinación agotada</span>;
  if (variantStock <= low) return <span className="text-sm font-semibold text-amber-700">Últimas {variantStock} unidades</span>;
  return <span className="text-sm text-green-700">Disponible</span>;
}

function Accordion({ title, children, defaultOpen }: { title: string; children: React.ReactNode; defaultOpen?: boolean }) {
  return (
    <details open={defaultOpen} className="group py-4">
      <summary className="flex cursor-pointer list-none items-center justify-between text-sm font-bold uppercase tracking-wide">
        {title}
        <Plus className="h-4 w-4 transition group-open:rotate-45" />
      </summary>
      <div className="mt-3 space-y-2 text-sm leading-relaxed text-neutral-600">{children}</div>
    </details>
  );
}
