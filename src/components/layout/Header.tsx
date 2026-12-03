"use client";

import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { Suspense, useEffect, useMemo, useRef, useState } from "react";
import { ChevronDown, ChevronRight, Heart, Menu, Search, ShoppingBag, User, X } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useCart, useFavorites } from "@/lib/store/cart";
import { useCartView } from "@/lib/store/cart-view";
import { useHydrated } from "@/lib/store/hydration";
import { categoryPath, childrenOf, filterProducts } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import { ProductImage } from "../product/ProductImage";
import { imagesOf } from "@/lib/product-media";

const MENU = ["hombre", "mujer", "calzado", "ropa", "accesorios"];

export function AnnouncementBar() {
  const all = useShop((s) => s.settings.announcements);
  const items = all.filter((a) => a.active);
  const [i, setI] = useState(0);
  useEffect(() => {
    if (items.length < 2) return;
    const t = setInterval(() => setI((x) => (x + 1) % items.length), 4000);
    return () => clearInterval(t);
  }, [items.length]);
  if (!items.length) return null;
  return (
    <div className="bg-kova-gold text-black" role="region" aria-label="Anuncios">
      <div className="container-k flex h-9 items-center justify-center overflow-hidden text-center text-[10px] font-semibold uppercase tracking-wider sm:text-xs sm:tracking-[0.18em]">
        <p key={items[i % items.length].id} className="animate-[fadeIn_.5s_ease]">
          {items[i % items.length].text}
        </p>
      </div>
    </div>
  );
}

export function Logo({ className = "h-14 w-14" }: { className?: string }) {
  return (
    <span className={`relative block ${className}`}>
      <Image src="/brand/kova-logo-crop.png" alt="KOVA - Estilo en cada paso" fill sizes="80px" priority className="object-contain" />
    </span>
  );
}

export function Header() {
  const categories = useShop((s) => s.categories);
  const hydrated = useHydrated();
  const { count } = useCartView();
  const favCount = useFavorites((s) => s.ids.length);
  const openDrawer = useCart((s) => s.openDrawer);
  const [mobile, setMobile] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [hover, setHover] = useState<string | null>(null);


  useEffect(() => {
    document.body.style.overflow = mobile || searchOpen ? "hidden" : "";
  }, [mobile, searchOpen]);

  const tops = MENU.map((id) => categories.find((c) => c.id === id)).filter(Boolean) as typeof categories;

  return (
    <header className="sticky top-0 z-40 bg-black text-white" onMouseLeave={() => setHover(null)}>
      <div className="container-k flex h-16 items-center gap-4 lg:h-[72px]">
        <button className="-ml-2 p-2 lg:hidden" onClick={() => setMobile(true)} aria-label="Abrir menú">
          <Menu className="h-6 w-6" />
        </button>

        <Link href="/" aria-label="KOVA inicio" className="shrink-0">
          <Logo className="h-12 w-12 lg:h-14 lg:w-14" />
        </Link>

        <nav className="mx-auto hidden h-full items-stretch lg:flex" aria-label="Principal">
          <NavLink href="/" exact onEnter={() => setHover(null)}>
            Inicio
          </NavLink>
          {tops.map((c) => (
            <NavLink
              key={c.id}
              href={categoryPath(categories, c)}
              onEnter={() => setHover(c.id)}
              hasMenu
            >
              {c.name}
            </NavLink>
          ))}
          <NavLink href="/tienda/ofertas" exact onEnter={() => setHover(null)} gold>
            Ofertas
          </NavLink>
        </nav>

        <div className="ml-auto flex items-center gap-1 lg:ml-0">
          <IconBtn label="Buscar" onClick={() => setSearchOpen(true)}>
            <Search className="h-5 w-5" />
          </IconBtn>
          <Link href="/cuenta" className="hidden rounded-full p-2 hover:bg-white/10 sm:block" aria-label="Mi cuenta">
            <User className="h-5 w-5" />
          </Link>
          <Link href="/favoritos" className="relative rounded-full p-2 hover:bg-white/10" aria-label="Favoritos">
            <Heart className="h-5 w-5" />
            {hydrated && favCount > 0 && <Badge n={favCount} />}
          </Link>
          <IconBtn label={`Carrito, ${count} productos`} onClick={openDrawer}>
            <ShoppingBag className="h-5 w-5" />
            {hydrated && count > 0 && <Badge n={count} />}
          </IconBtn>
        </div>
      </div>

      {/* Mega menú escritorio */}
      {hover && (
        <div
          className="absolute inset-x-0 top-full hidden border-t border-white/10 bg-white text-black shadow-xl lg:block"
          onClick={(e) => (e.target as HTMLElement).closest("a") && setHover(null)}
        >
          <MegaMenu parentId={hover} />
        </div>
      )}

      {mobile && <MobileMenu onClose={() => setMobile(false)} />}
      {searchOpen && <SearchOverlay onClose={() => setSearchOpen(false)} />}
    </header>
  );
}

function NavLink({
  href,
  children,
  exact,
  onEnter,
  hasMenu,
  gold,
}: {
  href: string;
  children: React.ReactNode;
  exact?: boolean;
  onEnter: () => void;
  hasMenu?: boolean;
  gold?: boolean;
}) {
  return (
    <Link
      href={href}
      onMouseEnter={onEnter}
      onFocus={onEnter}
      className={`relative flex items-center gap-1 px-3 text-[13px] font-semibold uppercase tracking-[0.12em] transition hover:text-kova-gold xl:px-4 ${
        gold ? "text-kova-gold" : ""
      }`}
    >
      {children}
      {hasMenu && <ChevronDown className="h-3.5 w-3.5 opacity-60" />}
      <Suspense fallback={null}>
        <ActiveBar href={href} exact={exact} />
      </Suspense>
    </Link>
  );
}

/** Subrayado de la sección activa (lee la URL, por eso va en su propio Suspense). */
function ActiveBar({ href, exact }: { href: string; exact?: boolean }) {
  const pathname = usePathname();
  const active = exact ? pathname === href : pathname.startsWith(href);
  return active ? <span className="absolute inset-x-3 bottom-0 h-[3px] bg-kova-gold" /> : null;
}

function IconBtn({ label, onClick, children }: { label: string; onClick: () => void; children: React.ReactNode }) {
  return (
    <button type="button" onClick={onClick} aria-label={label} className="relative rounded-full p-2 hover:bg-white/10">
      {children}
    </button>
  );
}

function Badge({ n }: { n: number }) {
  return (
    <span className="absolute -right-0.5 -top-0.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-kova-gold px-1 text-[10px] font-bold text-black">
      {n > 99 ? "99+" : n}
    </span>
  );
}

function MegaMenu({ parentId }: { parentId: string }) {
  const categories = useShop((s) => s.categories);
  const parent = categories.find((c) => c.id === parentId);
  if (!parent) return null;
  const kids = childrenOf(categories, parentId);
  return (
    <div className="container-k grid grid-cols-[1fr_280px] gap-10 py-8">
      <div>
        <Link href={categoryPath(categories, parent)} className="font-display text-2xl font-bold uppercase hover:text-kova-gold-dark">
          Todo {parent.name}
        </Link>
        <ul className="mt-5 grid grid-cols-3 gap-x-8 gap-y-2.5 xl:grid-cols-4">
          {kids.map((k) => (
            <li key={k.id}>
              <Link href={categoryPath(categories, k)} className="text-sm text-neutral-600 hover:text-black hover:underline">
                {k.name}
              </Link>
            </li>
          ))}
        </ul>
      </div>
      <div className="rounded-xl bg-black p-6 text-white">
        <p className="text-xs uppercase tracking-[0.2em] text-kova-gold">Pago contraentrega</p>
        <p className="font-display mt-2 text-2xl font-bold uppercase leading-tight">Compra ahora y paga cuando recibas</p>
        <Link href="/tienda?coleccion=nueva" className="mt-4 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4">
          Ver novedades <ChevronRight className="h-4 w-4" />
        </Link>
      </div>
    </div>
  );
}

function MobileMenu({ onClose }: { onClose: () => void }) {
  const categories = useShop((s) => s.categories);
  const [open, setOpen] = useState<string | null>(null);
  const tops = MENU.map((id) => categories.find((c) => c.id === id)).filter(Boolean) as typeof categories;
  return (
    <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Menú">
      <div className="absolute inset-0 bg-black/50" onClick={onClose} />
      <div className="absolute inset-y-0 left-0 flex w-[88%] max-w-sm flex-col bg-white text-black">
        <div className="flex h-16 items-center justify-between bg-black px-4 text-white">
          <Logo className="h-11 w-11" />
          <button onClick={onClose} aria-label="Cerrar menú" className="p-2">
            <X className="h-6 w-6" />
          </button>
        </div>
        <nav
          className="flex-1 overflow-y-auto px-2 py-3"
          aria-label="Menú móvil"
          onClick={(e) => (e.target as HTMLElement).closest("a") && onClose()}
        >
          <Link href="/" className="block rounded-lg px-3 py-3 font-display text-xl font-bold uppercase">
            Inicio
          </Link>
          {tops.map((c) => (
            <div key={c.id}>
              <button
                className="flex w-full items-center justify-between rounded-lg px-3 py-3 font-display text-xl font-bold uppercase"
                onClick={() => setOpen(open === c.id ? null : c.id)}
                aria-expanded={open === c.id}
              >
                {c.name}
                <ChevronDown className={`h-5 w-5 transition ${open === c.id ? "rotate-180" : ""}`} />
              </button>
              {open === c.id && (
                <ul className="mb-2 ml-3 border-l border-neutral-200 pl-3">
                  <li>
                    <Link href={categoryPath(categories, c)} className="block py-2 text-sm font-semibold">
                      Ver todo {c.name}
                    </Link>
                  </li>
                  {childrenOf(categories, c.id).map((k) => (
                    <li key={k.id}>
                      <Link href={categoryPath(categories, k)} className="block py-2 text-sm text-neutral-600">
                        {k.name}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          ))}
          <Link href="/tienda/ofertas" className="block rounded-lg px-3 py-3 font-display text-xl font-bold uppercase text-kova-gold-dark">
            Ofertas
          </Link>
          <div className="mt-4 space-y-1 border-t border-neutral-200 px-3 pt-4 text-sm">
            <Link href="/cuenta" className="flex items-center gap-2 py-2"><User className="h-4 w-4" /> Mi cuenta / Mis pedidos</Link>
            <Link href="/favoritos" className="flex items-center gap-2 py-2"><Heart className="h-4 w-4" /> Favoritos</Link>
          </div>
        </nav>
        <div className="bg-kova-sand px-5 py-4 text-xs font-semibold uppercase tracking-wider">
          Paga cuando recibas tu pedido
        </div>
      </div>
    </div>
  );
}

function SearchOverlay({ onClose }: { onClose: () => void }) {
  const router = useRouter();
  const products = useShop((s) => s.products);
  const categories = useShop((s) => s.categories);
  const [q, setQ] = useState("");
  const ref = useRef<HTMLInputElement>(null);
  useEffect(() => {
    ref.current?.focus();
    const k = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", k);
    return () => window.removeEventListener("keydown", k);
  }, [onClose]);
  const results = useMemo(
    () => (q.trim().length > 1 ? filterProducts(products, categories, { q, sort: "vendidos" }).slice(0, 6) : []),
    [q, products, categories]
  );
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    router.push(`/tienda?q=${encodeURIComponent(q.trim())}`);
    onClose();
  };
  return (
    <div className="fixed inset-0 z-50 bg-black/60" role="dialog" aria-modal="true" aria-label="Buscar productos" onClick={onClose}>
      <div className="bg-white text-black" onClick={(e) => e.stopPropagation()}>
        <form onSubmit={submit} className="container-k flex h-20 items-center gap-3">
          <Search className="h-6 w-6 shrink-0" />
          <input
            ref={ref}
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Buscar por nombre, referencia o categoría"
            className="h-full flex-1 bg-transparent text-lg outline-none"
            aria-label="Buscar"
            enterKeyHint="search"
          />
          <button type="button" onClick={onClose} aria-label="Cerrar búsqueda" className="p-2">
            <X className="h-6 w-6" />
          </button>
        </form>
        {q.trim().length > 1 && (
          <div className="container-k border-t border-neutral-200 py-5">
            {results.length === 0 ? (
              <p className="text-sm text-neutral-500">No encontramos productos para “{q}”.</p>
            ) : (
              <>
                <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
                  {results.map((p) => (
                    <li key={p.id}>
                      <Link href={`/producto/${p.slug}`} onClick={onClose} className="block">
                        <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-kova-sand">
                          <ProductImage src={imagesOf(p)[0]} alt={p.name} kind={p.kind} color={p.colors[0]?.hex} />
                        </div>
                        <p className="mt-2 text-sm font-semibold">{p.name}</p>
                        <p className="text-xs text-neutral-500">{formatCOP(p.price)}</p>
                      </Link>
                    </li>
                  ))}
                </ul>
                <button onClick={submit} className="mt-5 text-sm font-semibold underline underline-offset-4">
                  Ver todos los resultados
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
