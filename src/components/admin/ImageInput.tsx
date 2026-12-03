"use client";

import { useRef, useState } from "react";
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Trash2 } from "lucide-react";

/** Reduce la imagen en el navegador para no saturar el almacenamiento local. */
export async function fileToDataUrl(file: File, maxSize = 1200, quality = 0.82): Promise<string> {
  const bmp = await createImageBitmap(file);
  const scale = Math.min(1, maxSize / Math.max(bmp.width, bmp.height));
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bmp.width * scale);
  canvas.height = Math.round(bmp.height * scale);
  canvas.getContext("2d")!.drawImage(bmp, 0, 0, canvas.width, canvas.height);
  return canvas.toDataURL("image/jpeg", quality);
}

/**
 * Lista de imágenes: subir archivo, pegar URL o ruta (/productos/...), reordenar y eliminar.
 * La primera imagen es la principal.
 */
export function ImageList({ value, onChange, max = 8, maxSize }: { value: string[]; onChange: (v: string[]) => void; max?: number; maxSize?: number }) {
  const ref = useRef<HTMLInputElement>(null);
  const [url, setUrl] = useState("");
  const [busy, setBusy] = useState(false);

  const addFiles = async (files: FileList | null) => {
    if (!files) return;
    setBusy(true);
    const out: string[] = [];
    for (const f of Array.from(files).slice(0, max - value.length)) {
      if (!f.type.startsWith("image/")) continue;
      try { out.push(await fileToDataUrl(f, maxSize)); } catch { /* archivo inválido */ }
    }
    onChange([...value, ...out]);
    setBusy(false);
    if (ref.current) ref.current.value = "";
  };
  const move = (i: number, d: number) => {
    const j = i + d;
    if (j < 0 || j >= value.length) return;
    const n = [...value];
    [n[i], n[j]] = [n[j], n[i]];
    onChange(n);
  };

  return (
    <div>
      <div className="grid grid-cols-3 gap-3 sm:grid-cols-4">
        {value.map((src, i) => (
          <div key={i} className="group relative aspect-[4/5] overflow-hidden rounded-lg border border-neutral-200 bg-neutral-50">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={src} alt={`Imagen ${i + 1}`} className="h-full w-full object-cover" />
            {i === 0 && <span className="absolute left-1 top-1 rounded bg-black px-1.5 py-0.5 text-[10px] font-bold text-white">PRINCIPAL</span>}
            <div className="absolute inset-x-0 bottom-0 flex justify-between bg-black/60 p-1 text-white">
              <button type="button" onClick={() => move(i, -1)} aria-label="Mover a la izquierda"><ArrowLeft className="h-4 w-4" /></button>
              <button type="button" onClick={() => onChange(value.filter((_, k) => k !== i))} aria-label="Eliminar imagen"><Trash2 className="h-4 w-4" /></button>
              <button type="button" onClick={() => move(i, 1)} aria-label="Mover a la derecha"><ArrowRight className="h-4 w-4" /></button>
            </div>
          </div>
        ))}
        {value.length < max && (
          <button
            type="button"
            onClick={() => ref.current?.click()}
            className="flex aspect-[4/5] flex-col items-center justify-center gap-1 rounded-lg border-2 border-dashed border-neutral-300 text-xs text-neutral-500 hover:border-black hover:text-black"
          >
            <ImagePlus className="h-6 w-6" />
            {busy ? "Procesando…" : "Subir foto"}
          </button>
        )}
      </div>
      <input ref={ref} type="file" accept="image/*" multiple hidden onChange={(e) => addFiles(e.target.files)} />
      {value.length < max && (
        <div className="mt-3 flex gap-2">
          <div className="relative flex-1">
            <Link2 className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-neutral-400" />
            <input className="input pl-8" placeholder="o pega una URL / ruta: /productos/KV-TN-001/1.jpg" value={url} onChange={(e) => setUrl(e.target.value)} />
          </div>
          <button
            type="button"
            className="btn-outline px-4 py-2"
            onClick={() => {
              const u = url.trim();
              if (!u || !(u.startsWith("/") || u.startsWith("https://"))) return;
              onChange([...value, u]);
              setUrl("");
            }}
          >
            Agregar
          </button>
        </div>
      )}
    </div>
  );
}

export function SingleImage({ value, onChange, label, maxSize = 1920 }: { value?: string; onChange: (v?: string) => void; label: string; maxSize?: number }) {
  return (
    <div>
      <p className="label">{label}</p>
      <ImageList value={value ? [value] : []} onChange={(v) => onChange(v[0])} max={1} maxSize={maxSize} />
    </div>
  );
}
