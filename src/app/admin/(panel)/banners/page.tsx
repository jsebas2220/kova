"use client";

import { EyeOff } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import type { Banner } from "@/lib/types";
import { Empty, FileNote, PageHeader, Panel } from "@/components/admin/ui";

/** Banners de la página de inicio. Se configuran en config/banners.json (iguales para todos los visitantes). */
export default function BannersAdmin() {
  const banners = useShop((s) => s.banners);
  const group = (pl: Banner["placement"]) => banners.filter((b) => b.placement === pl).sort((a, b) => a.order - b.order);

  const section = (pl: Banner["placement"], title: string, help: string) => (
    <Panel title={title}>
      <p className="mb-3 text-xs text-neutral-500">{help}</p>
      {group(pl).length === 0 ? (
        <Empty>Sin banners.</Empty>
      ) : (
        <ul className="space-y-3">
          {group(pl).map((b, i) => (
            <li key={b.id} className={`flex gap-3 rounded-lg border border-neutral-200 p-3 ${b.visible ? "" : "opacity-50"}`}>
              <div className="relative h-16 w-28 shrink-0 overflow-hidden rounded bg-black">
                {b.imageDesktop || b.imageMobile ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.imageDesktop || b.imageMobile} alt="" className="h-full w-full object-cover" />
                ) : (
                  <span className="grid h-full place-items-center px-1 text-center text-[9px] tracking-widest text-white/50">SIN IMAGEN</span>
                )}
              </div>
              <div className="min-w-0 flex-1 text-sm">
                <p className="font-semibold">
                  {i + 1}. {b.title || "(sin título)"}
                  {!b.visible && (
                    <span className="ml-2 inline-flex items-center gap-1 text-xs font-normal text-neutral-500">
                      <EyeOff className="h-3 w-3" /> oculto
                    </span>
                  )}
                </p>
                <p className="truncate text-neutral-600">{b.subtitle}</p>
                <p className="mt-1 text-xs text-neutral-500">
                  {[b.primaryLabel && `${b.primaryLabel} → ${b.primaryHref}`, b.secondaryLabel && `${b.secondaryLabel} → ${b.secondaryHref}`]
                    .filter(Boolean)
                    .join("   ·   ")}
                </p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );

  return (
    <>
      <PageHeader title="Banners" subtitle="Carrusel principal y bloques promocionales de la página de inicio" />
      <div className="space-y-6">
        {section("hero", "Principales (carrusel)", "Imágenes recomendadas: escritorio 2400×1200, celular 1080×1600.")}
        {section("promo", "Promocionales", "Bloques debajo de las categorías. Imagen recomendada: 1200×1200.")}
        <FileNote file="banners.json">
          Copia las imágenes en <code className="font-mono">web/public/banners/</code> y escribe su ruta en el archivo, por ejemplo{" "}
          <code className="font-mono">&quot;/banners/hero-1.jpg&quot;</code>. El orden del archivo es el orden en la página.
        </FileNote>
      </div>
    </>
  );
}
