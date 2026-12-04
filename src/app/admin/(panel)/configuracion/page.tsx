"use client";

import { useRef, useState } from "react";
import { Download, Plus, RotateCcw, Trash2, Upload } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatDate, uid } from "@/lib/format";
import { waGeneral, waLink } from "@/lib/whatsapp";
import { PageHeader, Panel, Toggle } from "@/components/admin/ui";
import { ImageList } from "@/components/admin/ImageInput";

export default function SettingsAdmin() {
  const settings = useShop((s) => s.settings);
  const subscribers = useShop((s) => s.subscribers);
  const { updateSettings, resetDemo } = useShop.getState();
  const [wa, setWa] = useState(settings.whatsappNumber);
  const [waMsg, setWaMsg] = useState("");
  const [newAnn, setNewAnn] = useState("");
  const fileRef = useRef<HTMLInputElement>(null);
  const [backupMsg, setBackupMsg] = useState("");

  const saveWa = () => {
    const n = wa.replace(/\D/g, "");
    if (n && !/^573\d{9}$/.test(n)) return setWaMsg("Formato: 57 + celular de 10 dígitos. Ej: 573001234567");
    updateSettings({ whatsappNumber: n });
    setWaMsg(n ? "Número guardado." : "Número eliminado: los botones de WhatsApp se ocultan.");
  };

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
      <PageHeader title="Configuración" subtitle="WhatsApp, anuncios, Instagram, checkout y respaldos" />
      <div className="grid gap-6 xl:grid-cols-2">
        <Panel title="WhatsApp oficial">
          <label className="label">Número (con indicativo 57)</label>
          <div className="flex gap-2">
            <input className="input" placeholder="573001234567" inputMode="numeric" value={wa} onChange={(e) => setWa(e.target.value)} />
            <button onClick={saveWa} className="btn-primary px-4 py-2">Guardar</button>
          </div>
          {waMsg && <p className="mt-2 text-xs text-neutral-600">{waMsg}</p>}
          <p className="mt-2 text-xs text-neutral-500">Se usa en el botón flotante, fichas de producto, confirmación de pedidos y pie de página.</p>
          {test && <a href={test} target="_blank" rel="noopener noreferrer" className="mt-2 inline-block text-xs underline">Probar enlace</a>}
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

        <Panel title="Redes sociales">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label">Usuario de Instagram</label><input className="input" value={settings.instagramUser} onChange={(e) => updateSettings({ instagramUser: e.target.value })} /></div>
            <div><label className="label">Enlace de Instagram</label><input className="input" value={settings.instagramUrl} onChange={(e) => updateSettings({ instagramUrl: e.target.value.trim() })} /></div>
            <div><label className="label">Enlace de Facebook</label><input className="input" placeholder="https://www.facebook.com/..." value={settings.facebookUrl ?? ""} onChange={(e) => updateSettings({ facebookUrl: e.target.value.trim() })} /></div>
            <div><label className="label">Enlace de X (Twitter)</label><input className="input" placeholder="https://x.com/..." value={settings.xUrl ?? ""} onChange={(e) => updateSettings({ xUrl: e.target.value.trim() })} /></div>
          </div>
          <p className="mt-2 text-xs text-neutral-500">Los botones flotantes y los del pie de página solo aparecen para las redes que tengan enlace. WhatsApp se configura arriba.</p>
          <p className="label mt-4">Fotos de la sección “KOVA en tu día a día” (hasta 6)</p>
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
