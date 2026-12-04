"use client";

import { useRef, useState } from "react";
import { Download, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatDate, uid } from "@/lib/format";
import { waGeneral, waLink } from "@/lib/whatsapp";
import { CONTACT } from "@/lib/config/contact";
import { PageHeader, Panel, Toggle } from "@/components/admin/ui";
import { ImageList } from "@/components/admin/ImageInput";

export default function SettingsAdmin() {
  const settings = useShop((s) => s.settings);
  const subscribers = useShop((s) => s.subscribers);
  const { updateSettings, resetDemo } = useShop.getState();
  const [newAnn, setNewAnn] = useState("");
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
          <div className="mt-4 rounded-lg bg-amber-50 p-3 text-xs text-amber-900">
            <p className="font-semibold">¿Cómo se cambian?</p>
            <p className="mt-1">
              Edita el archivo <code className="font-mono">web/config/tienda.json</code> (celular de 10 dígitos, con o sin 57; enlaces completos
              con https://), guárdalo y súbelo a GitHub. Render actualiza la tienda para todos los visitantes.
            </p>
            <p className="mt-1">
              No se editan aquí porque la tienda aún no tiene base de datos: un cambio hecho en este panel solo se vería en este navegador.
            </p>
          </div>
        </Panel>

        <Panel title="Barra de anuncios (rotativa)">
          <ul className="space-y-2">
            {settings.announcements.map((a) => (
              <li key={a.id} className="flex items-center gap-2">
                <Toggle checked={a.active} onChange={(v) => updateSettings({ announcements: settings.announcements.map((x) => (x.id === a.id ? { ...x, active: v } : x)) })} />
                <input className="input py-1.5" value={a.text} onChange={(e) => updateSettings({ announcements: settings.announcements.map((x) => (x.id === a.id ? { ...x, text: e.target.value } : x)) })} />
                <button onClick={() => updateSettings({ announcements: settings.announcements.filter((x) => x.id !== a.id) })} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
              </li>
            ))}
          </ul>
          <form
            className="mt-3 flex gap-2"
            onSubmit={(e) => {
              e.preventDefault();
              if (!newAnn.trim()) return;
              updateSettings({ announcements: [...settings.announcements, { id: uid("a_"), text: newAnn.trim(), active: true }] });
              setNewAnn("");
            }}
          >
            <input className="input" placeholder="Nuevo mensaje" value={newAnn} onChange={(e) => setNewAnn(e.target.value)} />
            <button className="btn-outline px-4 py-2"><Plus className="h-4 w-4" /></button>
          </form>
        </Panel>

        <Panel title="Instagram: fotos de la página de inicio">
          <p className="label">Fotos de la sección “KOVA en tu día a día” (hasta 6)</p>
          <ImageList value={settings.instagramImages} onChange={(v) => updateSettings({ instagramImages: v })} max={6} maxSize={800} />
          <p className="mt-2 text-xs text-neutral-500">Para mostrar publicaciones reales automáticamente se requiere la API oficial de Instagram (Meta) en el backend.</p>
        </Panel>

        <Panel title="Checkout e inventario">
          <div className="space-y-4">
            <Toggle checked={settings.requireDocument} onChange={(v) => updateSettings({ requireDocument: v })} label="Solicitar número de documento en el checkout" />
            <div>
              <label className="label">Umbral de inventario bajo (unidades)</label>
              <input type="number" min={0} className="input w-32" value={settings.lowStockThreshold} onChange={(e) => updateSettings({ lowStockThreshold: Math.max(0, Number(e.target.value) || 0) })} />
            </div>
            <div>
              <label className="label">Correo de contacto (pie de página)</label>
              <input type="email" className="input" value={settings.email} onChange={(e) => updateSettings({ email: e.target.value })} />
            </div>
          </div>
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
