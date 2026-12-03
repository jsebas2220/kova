"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";
import {
  Boxes,
  ExternalLink,
  Image as ImageIcon,
  LayoutDashboard,
  ListTree,
  LogOut,
  Menu,
  Package,
  Settings,
  ShoppingCart,
  Truck,
  Users,
  X,
} from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useHydrated } from "@/lib/store/hydration";

const NAV = [
  { href: "/admin", label: "Dashboard", icon: LayoutDashboard },
  { href: "/admin/pedidos", label: "Pedidos", icon: ShoppingCart },
  { href: "/admin/productos", label: "Productos", icon: Package },
  { href: "/admin/inventario", label: "Inventario", icon: Boxes },
  { href: "/admin/categorias", label: "Categorías", icon: ListTree },
  { href: "/admin/banners", label: "Banners", icon: ImageIcon },
  { href: "/admin/clientes", label: "Clientes", icon: Users },
  { href: "/admin/envios", label: "Envíos", icon: Truck },
  { href: "/admin/configuracion", label: "Configuración", icon: Settings },
];

export function PanelShell({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const hydrated = useHydrated();
  const newOrders = useShop((s) => s.orders.filter((o) => o.status === "nuevo").length);
  const [open, setOpen] = useState(false);

  const [lastPath, setLastPath] = useState(pathname);
  if (pathname !== lastPath) {
    setLastPath(pathname);
    setOpen(false);
  }

  const logout = async () => {
    await fetch("/api/admin/logout", { method: "POST" });
    router.replace("/admin/login");
    router.refresh();
  };

  const nav = (
    <nav className="flex flex-1 flex-col gap-1 p-3">
      {NAV.map(({ href, label, icon: Icon }) => {
        const active = href === "/admin" ? pathname === "/admin" : pathname.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            className={`flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm transition ${active ? "bg-white text-black" : "text-white/70 hover:bg-white/10 hover:text-white"}`}
          >
            <Icon className="h-4 w-4" />
            {label}
            {href === "/admin/pedidos" && hydrated && newOrders > 0 && (
              <span className="ml-auto rounded-full bg-kova-gold px-2 text-xs font-bold text-black">{newOrders}</span>
            )}
          </Link>
        );
      })}
      <div className="mt-auto space-y-1 border-t border-white/10 pt-3">
        <Link href="/" target="_blank" className="flex items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white">
          <ExternalLink className="h-4 w-4" /> Ver tienda
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-lg px-3 py-2.5 text-sm text-white/70 hover:bg-white/10 hover:text-white">
          <LogOut className="h-4 w-4" /> Cerrar sesión
        </button>
      </div>
    </nav>
  );

  const brand = (
    <div className="flex items-center gap-3 border-b border-white/10 p-4">
      <span className="relative h-10 w-10 overflow-hidden rounded bg-black">
        <Image src="/brand/kova-logo-crop.png" alt="KOVA" fill sizes="40px" className="object-contain" />
      </span>
      <div>
        <p className="font-display text-lg font-bold uppercase leading-none text-white">KOVA</p>
        <p className="text-[10px] uppercase tracking-widest text-kova-gold">Administración</p>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen">
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col bg-black lg:flex">
        {brand}
        {nav}
      </aside>
      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="absolute inset-0 bg-black/50" onClick={() => setOpen(false)} />
          <aside className="absolute inset-y-0 left-0 flex w-64 flex-col bg-black">
            <button onClick={() => setOpen(false)} className="absolute right-3 top-4 text-white" aria-label="Cerrar menú"><X className="h-5 w-5" /></button>
            {brand}
            {nav}
          </aside>
        </div>
      )}
      <div className="min-w-0 flex-1">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-neutral-200 bg-white px-4 lg:hidden">
          <button onClick={() => setOpen(true)} aria-label="Abrir menú"><Menu className="h-5 w-5" /></button>
          <p className="font-display text-lg font-bold uppercase">KOVA Admin</p>
        </header>
        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2 text-xs text-amber-900 sm:px-8">
          <strong>Modo demostración sin backend:</strong> los datos se guardan en este navegador. Los pedidos hechos desde otros dispositivos no llegan aquí; se reciben por WhatsApp hasta conectar la base de datos.
        </div>
        <main className="p-4 sm:p-8">{hydrated ? children : <p className="text-sm text-neutral-400">Cargando datos…</p>}</main>
      </div>
    </div>
  );
}
