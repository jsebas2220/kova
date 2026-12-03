"use client";

import { useState } from "react";
import { ArrowDown, ArrowUp, Pencil, Plus, Trash2, X } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { uid } from "@/lib/format";
import type { Banner } from "@/lib/types";
import { Empty, PageHeader, Panel, Toggle } from "@/components/admin/ui";
import { SingleImage } from "@/components/admin/ImageInput";

export default function BannersAdmin() {
  const banners = useShop((s) => s.banners);
  const { saveBanner, deleteBanner } = useShop.getState();
  const [editing, setEditing] = useState<Banner | null>(null);

  const group = (pl: Banner["placement"]) => banners.filter((b) => b.placement === pl).sort((a, b) => a.order - b.order);
  const move = (b: Banner, d: -1 | 1) => {
    const list = group(b.placement);
    const i = list.findIndex((x) => x.id === b.id);
    const j = i + d;
    if (j < 0 || j >= list.length) return;
    [list[i], list[j]] = [list[j], list[i]];
    list.forEach((x, k) => x.order !== k && saveBanner({ ...x, order: k }));
  };
  const create = (placement: Banner["placement"]) =>
    setEditing({ id: "", placement, title: "", subtitle: "", order: group(placement).length, visible: true, primaryLabel: "", primaryHref: "/tienda" });

  const section = (pl: Banner["placement"], title: string, help: string) => (
    <Panel title={title} actions={<button onClick={() => create(pl)} className="btn-outline px-3 py-1.5 text-xs"><Plus className="h-3.5 w-3.5" /> Agregar</button>}>
      <p className="mb-3 text-xs text-neutral-500">{help}</p>
      {group(pl).length === 0 ? <Empty>Sin banners.</Empty> : (
        <ul className="divide-y divide-neutral-100">
          {group(pl).map((b, i, arr) => (
            <li key={b.id} className="flex items-center gap-3 py-3">
              <div className="flex flex-col">
                <button disabled={i === 0} onClick={() => move(b, -1)} className="disabled:opacity-20" aria-label="Subir"><ArrowUp className="h-3.5 w-3.5" /></button>
                <button disabled={i === arr.length - 1} onClick={() => move(b, 1)} className="disabled:opacity-20" aria-label="Bajar"><ArrowDown className="h-3.5 w-3.5" /></button>
              </div>
              <div className="relative h-14 w-24 shrink-0 overflow-hidden rounded bg-black">
                {b.imageDesktop ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={b.imageDesktop} alt="" className="h-full w-full object-cover" />
                ) : <span className="grid h-full place-items-center text-[9px] text-white/50">SIN IMAGEN</span>}
              </div>
              <div className="min-w-0 flex-1">
                <p className="truncate font-semibold">{b.title}</p>
                <p className="truncate text-xs text-neutral-500">{b.subtitle}</p>
              </div>
              <Toggle checked={b.visible} onChange={(v) => saveBanner({ ...b, visible: v })} />
              <button onClick={() => setEditing(b)} className="rounded p-2 hover:bg-neutral-100" aria-label="Editar"><Pencil className="h-4 w-4" /></button>
              <button onClick={() => confirm("¿Eliminar este banner?") && deleteBanner(b.id)} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
            </li>
          ))}
        </ul>
      )}
    </Panel>
  );

  return (
    <>
      <PageHeader title="Banners" subtitle="Imágenes, textos, botones, enlaces, orden y visibilidad" />
      <div className="space-y-6">
        {section("hero", "Banner principal (HERO)", "Carrusel de la parte superior de la página principal. Recomendado: escritorio 2400×1200 px, celular 1080×1600 px.")}
        {section("promo", "Banners publicitarios", "Espacios promocionales entre secciones. El primero es grande; el segundo y tercero se muestran lado a lado.")}
      </div>
      {editing && (
        <Editor
          initial={editing}
          onClose={() => setEditing(null)}
          onSave={(b) => { saveBanner({ ...b, id: b.id || uid("b_") }); setEditing(null); }}
        />
      )}
    </>
  );
}

function Editor({ initial, onClose, onSave }: { initial: Banner; onClose: () => void; onSave: (b: Banner) => void }) {
  const [b, setB] = useState(initial);
  const [err, setErr] = useState("");
  const f = (k: keyof Banner) => ({ value: (b[k] as string) ?? "", onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setB({ ...b, [k]: e.target.value }) });
  const validHref = (h?: string) => !h || h.startsWith("/") || h.startsWith("https://");
  return (
    <div className="fixed inset-0 z-50 grid place-items-center p-4" role="dialog" aria-modal="true">
      <div className="absolute inset-0 bg-black/40" onClick={onClose} />
      <form
        className="relative max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6"
        onSubmit={(e) => {
          e.preventDefault();
          if (!b.title.trim()) return setErr("El título es obligatorio.");
          if (!validHref(b.primaryHref) || !validHref(b.secondaryHref)) return setErr("Los enlaces deben empezar por / (página interna) o https://");
          onSave(b);
        }}
      >
        <div className="mb-4 flex items-center justify-between">
          <h2 className="font-display text-xl font-bold uppercase">{initial.id ? "Editar banner" : "Nuevo banner"}</h2>
          <button type="button" onClick={onClose} aria-label="Cerrar"><X className="h-5 w-5" /></button>
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div className="sm:col-span-2"><label className="label">Título</label><input className="input" {...f("title")} /></div>
          <div className="sm:col-span-2"><label className="label">Descripción</label><textarea className="input" {...f("subtitle")} /></div>
          <div><label className="label">Botón principal: texto</label><input className="input" {...f("primaryLabel")} /></div>
          <div><label className="label">Botón principal: enlace</label><input className="input" placeholder="/tienda/calzado" {...f("primaryHref")} /></div>
          {b.placement === "hero" && (
            <>
              <div><label className="label">Botón secundario: texto</label><input className="input" {...f("secondaryLabel")} /></div>
              <div><label className="label">Botón secundario: enlace</label><input className="input" {...f("secondaryHref")} /></div>
            </>
          )}
          <SingleImage label="Imagen para computador" value={b.imageDesktop} onChange={(v) => setB({ ...b, imageDesktop: v })} />
          <SingleImage label="Imagen para celular (opcional)" value={b.imageMobile} onChange={(v) => setB({ ...b, imageMobile: v })} maxSize={1200} />
          <div className="sm:col-span-2"><Toggle checked={b.visible} onChange={(v) => setB({ ...b, visible: v })} label="Visible" /></div>
        </div>
        {err && <p className="mt-3 text-sm text-red-600">{err}</p>}
        <button className="btn-primary mt-6 w-full">Guardar banner</button>
      </form>
    </div>
  );
}
