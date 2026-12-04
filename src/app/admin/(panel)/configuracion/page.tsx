"use client";

import { useRef, useState } from "react";
import { Download, RotateCcw, Upload } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatDate } from "@/lib/format";
import { waGeneral, waLink } from "@/lib/whatsapp";
import { CONTACT } from "@/lib/config/tienda";
import { FileNote, PageHeader, Panel } from "@/components/admin/ui";

export default function SettingsAdmin() {
  const settings = useShop((s) => s.settings);
  const subscribers = useShop((s) => s.subscribers);
  const { resetDemo } = useShop.getState();
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupMsg, setBackupMsg] = useState("");

  const exportBackup = () => {
    const s = useShop.getState();
    const data = { version: 1, exportedAt: new Date().toISOString(), products: s.products, categories: s.categories, banners: s.banners, settings: s.settings, shippingRates: s.shippingRates, carriers: s.carriers, orders: s.orders, subscribers: s.subscribers };
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([JSON.stringify(data)], { type: "application/json" }));
    a.download = `respaldo-kova-${new Date().toISOString().slice(0, 10)}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
  };

  const importBackup = async (file?: File) => {
    if (!file) return;
    try {
      const data = JSON.parse(await file.text());
      if (!Array.isArray(data.products) || !Array.isArray(data.categories) || !data.settings) throw new Error("Archivo no válido.");
      if (!confirm("Esto reemplazará TODOS los datos actuales por los del respaldo. ¿Continuar?")) return;
      useShop.setState({
        products: data.products, categories: data.categories, banners: data.banners ?? [], settings: { ...useShop.getState().settings, ...data.settings },
        shippingRates: data.shippingRates ?? [], carriers: data.carriers ?? [], orders: data.orders ?? [], subscribers: data.subscribers ?? [],
      });
      setBackupMsg("Respaldo restaurado correctamente.");
    } catch (e) {
      setBackupMsg(`No se pudo restaurar: ${(e as Error).message}`);
    } finally {
      if (fileRef.current) fileRef.current.value = "";
    }
  };

  const test = waLink(settings.whatsappNumber, waGeneral());

  return (
    <>
      <PageHeader title="Configuración" subtitle="Contacto y redes, anuncios, checkout y respaldos" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="WhatsApp y redes sociales">
          <ContactTable />
          {test && <a href={test} target="_blank" rel="noopener noreferrer" className="mt-3 inline-block text-xs underline">Probar enlace de WhatsApp</a>}
          <FileNote file="tienda.json">
            No se editan aquí porque la tienda aún no tiene base de datos: un cambio hecho en este panel solo se vería en este navegador.
          </FileNote>
        </Panel>

        <Panel title="Barra de anuncios (rotativa)">
          {settings.announcements.length === 0 ? (
            <p className="text-sm text-neutral-500">Sin anuncios: la barra superior no se muestra.</p>
          ) : (
            <ol className="list-decimal space-y-1.5 pl-5 text-sm">
              {settings.announcements.map((a) => <li key={a.id}>{a.text}</li>)}
            </ol>
          )}
          <FileNote file="tienda.json">Lista &quot;anuncios&quot;. Para quitar uno, bórralo de la lista.</FileNote>
        </Panel>

        <Panel title="Instagram: fotos de la página de inicio">
          {settings.instagramImages.length === 0 ? (
            <p className="text-sm text-neutral-500">Sin fotos: la sección muestra imágenes genéricas.</p>
          ) : (
            <div className="grid grid-cols-6 gap-2">
              {settings.instagramImages.map((src) => (
                // eslint-disable-next-line @next/next/no-img-element
                <img key={src} src={src} alt="" className="aspect-square w-full rounded object-cover" />
              ))}
            </div>
          )}
          <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            <span className="font-semibold">Se cambian copiando hasta 6 fotos en </span>
            <code className="font-mono">web/public/instagram/</code> (se ordenan por nombre y se recortan cuadradas solas). Luego súbelas a GitHub.
          </div>
        </Panel>

        <Panel title="Checkout, inventario y contacto">
          <ul className="divide-y divide-neutral-100 text-sm">
            <li className="flex justify-between gap-3 py-2"><span>Pedir número de documento al comprar</span><span className="font-medium">{settings.requireDocument ? "Sí" : "No"}</span></li>
            <li className="flex justify-between gap-3 py-2"><span>Aviso de inventario bajo desde</span><span className="font-medium">{settings.lowStockThreshold} unidades</span></li>
            <li className="flex justify-between gap-3 py-2"><span>Correo de contacto (pie de página)</span><span className="font-medium">{settings.email || <span className="text-xs font-normal text-neutral-400">Sin configurar</span>}</span></li>
          </ul>
          <FileNote file="tienda.json">Campos &quot;pedirDocumentoEnCheckout&quot;, &quot;inventarioBajo&quot; y &quot;correo&quot;.</FileNote>
        </Panel>

        <Panel title={`Suscriptores del boletín (${subscribers.length})`}>
          {subscribers.length === 0 ? <p className="text-sm text-neutral-500">Sin suscriptores aún.</p> : (
            <ul className="max-h-56 divide-y divide-neutral-100 overflow-y-auto text-sm">
              {subscribers.map((s) => <li key={s.email} className="flex justify-between py-1.5"><span>{s.email}</span><span className="text-xs text-neutral-400">{formatDate(s.createdAt)}</span></li>)}
            </ul>
          )}
        </Panel>

        <Panel title="Respaldos y datos">
          <p className="mb-3 text-sm text-neutral-600">Descarga una copia de seguridad de productos, pedidos y configuración. Recomendado: hacerlo con frecuencia mientras se opera sin backend.</p>
          <div className="flex flex-wrap gap-2">
            <button onClick={exportBackup} className="btn-primary px-4 py-2"><Download className="h-4 w-4" /> Descargar respaldo</button>
            <button onClick={() => fileRef.current?.click()} className="btn-outline px-4 py-2"><Upload className="h-4 w-4" /> Restaurar respaldo</button>
            <input ref={fileRef} type="file" accept="application/json" hidden onChange={(e) => importBackup(e.target.files?.[0])} />
          </div>
          {backupMsg && <p className="mt-2 text-sm">{backupMsg}</p>}
          <div className="mt-6 border-t border-neutral-200 pt-4">
            <button
              onClick={() => confirm("¿Restablecer la tienda al catálogo de demostración? Se borrarán productos, pedidos y configuración de este navegador.") && resetDemo()}
              className="flex items-center gap-2 text-sm text-red-600 hover:underline"
            >
              <RotateCcw className="h-4 w-4" /> Restablecer datos de demostración
            </button>
          </div>
        </Panel>
      </div>
    </>
  );
}

/** Datos de contacto vigentes (config/tienda.json). */
function ContactTable() {
  const rows: [string, string, string][] = [
    ["WhatsApp", CONTACT.whatsappNumber ? `+${CONTACT.whatsappNumber}` : "", CONTACT.whatsappRaw && !CONTACT.whatsappNumber ? `"${CONTACT.whatsappRaw}" no es un celular válido` : ""],
    ["Instagram", CONTACT.instagramUrl ? `${CONTACT.instagramUser} · ${CONTACT.instagramUrl}` : "", ""],
    ["Facebook", CONTACT.facebookUrl, ""],
    ["X (Twitter)", CONTACT.xUrl, ""],
  ];
  return (
    <ul className="divide-y divide-neutral-100 text-sm">
      {rows.map(([name, value, error]) => (
        <li key={name} className="flex items-start justify-between gap-3 py-2">
          <span className="font-medium">{name}</span>
          {value ? (
            <span className="break-all text-right text-neutral-700">{value}</span>
          ) : (
            <span className={`text-right text-xs ${error ? "text-red-600" : "text-neutral-400"}`}>{error || "Sin configurar (no se muestra)"}</span>
          )}
        </li>
      ))}
    </ul>
  );
}
