"use client";

import { useState } from "react";
import { Plus, Trash2 } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { DEPARTMENTS } from "@/lib/colombia";
import { formatCOP, uid } from "@/lib/format";
import type { Carrier, ShippingRate } from "@/lib/types";
import { Empty, PageHeader, Panel, Toggle } from "@/components/admin/ui";

const emptyRate = (): ShippingRate => ({ id: "", department: "", city: "", price: 0, estimatedDays: "", carrier: "", active: true });

export default function ShippingAdmin() {
  const rates = useShop((s) => s.shippingRates);
  const carriers = useShop((s) => s.carriers);
  const fallback = useShop((s) => s.settings.shippingFallbackMessage);
  const { saveShippingRate, deleteShippingRate, saveCarrier, deleteCarrier, updateSettings } = useShop.getState();
  const [r, setR] = useState<ShippingRate>(emptyRate());
  const [err, setErr] = useState("");
  const [carrier, setCarrier] = useState<Carrier>({ id: "", name: "", trackingUrl: "", active: true });

  const addRate = (e: React.FormEvent) => {
    e.preventDefault();
    if (!r.department) return setErr("Selecciona el departamento.");
    if (r.price < 0) return setErr("La tarifa no puede ser negativa.");
    const dup = rates.find((x) => x.department === r.department && x.city.trim().toLowerCase() === r.city.trim().toLowerCase());
    if (dup) return setErr("Ya existe una tarifa para ese destino. Edítala en la tabla.");
    saveShippingRate({ ...r, city: r.city.trim(), id: uid("r_") });
    setR(emptyRate());
    setErr("");
  };

  const sorted = [...rates].sort((a, b) => a.department.localeCompare(b.department) || a.city.localeCompare(b.city));

  return (
    <>
      <PageHeader title="Envíos" subtitle="Cobertura, tarifas por destino, tiempos estimados y transportadoras" />
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        La tienda busca primero una tarifa para la <strong>ciudad</strong> exacta; si no existe, usa la del <strong>departamento</strong> (ciudad vacía).
        Si no hay ninguna, el cliente ve “envío por confirmar” y el pedido se registra igual. No hay tarifas precargadas: ingresa las reales de tu transportadora.
      </div>

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <Panel title="Nueva tarifa">
            <form onSubmit={addRate} className="grid gap-3 sm:grid-cols-3">
              <div>
                <label className="label">Departamento</label>
                <select className="input" value={r.department} onChange={(e) => setR({ ...r, department: e.target.value })}>
                  <option value="">Selecciona…</option>
                  {DEPARTMENTS.map((d) => <option key={d.name}>{d.name}</option>)}
                </select>
              </div>
              <div>
                <label className="label">Ciudad / municipio</label>
                <input className="input" placeholder="Vacío = todo el departamento" value={r.city} onChange={(e) => setR({ ...r, city: e.target.value })} />
              </div>
              <div>
                <label className="label">Tarifa (COP)</label>
                <input className="input" inputMode="numeric" value={r.price || ""} placeholder="0 = gratis" onChange={(e) => setR({ ...r, price: Number(e.target.value.replace(/\D/g, "")) })} />
              </div>
              <div>
                <label className="label">Tiempo estimado</label>
                <input className="input" placeholder="Ej: 2 a 4 días hábiles" value={r.estimatedDays} onChange={(e) => setR({ ...r, estimatedDays: e.target.value })} />
              </div>
              <div>
                <label className="label">Transportadora</label>
                <input className="input" list="carrier-list" value={r.carrier} onChange={(e) => setR({ ...r, carrier: e.target.value })} />
                <datalist id="carrier-list">{carriers.map((c) => <option key={c.id} value={c.name} />)}</datalist>
              </div>
              <div className="flex items-end"><button className="btn-primary w-full py-2.5"><Plus className="h-4 w-4" /> Agregar</button></div>
              {err && <p className="text-sm text-red-600 sm:col-span-3">{err}</p>}
            </form>
          </Panel>

          <Panel title={`Tarifas configuradas (${rates.length})`}>
            {sorted.length === 0 ? <Empty>Sin tarifas. Todos los destinos muestran “envío por confirmar”.</Empty> : (
              <div className="overflow-x-auto">
                <table className="w-full min-w-[640px] text-sm">
                  <thead className="text-left text-xs uppercase text-neutral-500">
                    <tr><th className="py-2">Destino</th><th>Tarifa</th><th>Tiempo</th><th>Transportadora</th><th>Activa</th><th /></tr>
                  </thead>
                  <tbody className="divide-y divide-neutral-100">
                    {sorted.map((x) => (
                      <tr key={x.id}>
                        <td className="py-2">{x.city || <em className="text-neutral-500">Todo</em>} · {x.department}</td>
                        <td>
                          <input className="input w-28 py-1" inputMode="numeric" value={x.price} onChange={(e) => saveShippingRate({ ...x, price: Number(e.target.value.replace(/\D/g, "")) })} aria-label="Tarifa" />
                          <span className="ml-1 text-xs text-neutral-400">{formatCOP(x.price)}</span>
                        </td>
                        <td><input className="input w-36 py-1" value={x.estimatedDays} onChange={(e) => saveShippingRate({ ...x, estimatedDays: e.target.value })} aria-label="Tiempo" /></td>
                        <td><input className="input w-32 py-1" value={x.carrier} onChange={(e) => saveShippingRate({ ...x, carrier: e.target.value })} aria-label="Transportadora" /></td>
                        <td><Toggle checked={x.active} onChange={(v) => saveShippingRate({ ...x, active: v })} /></td>
                        <td><button onClick={() => deleteShippingRate(x.id)} className="rounded p-2 text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </Panel>
        </div>

        <div className="space-y-6">
          <Panel title="Transportadoras">
            <form
              className="space-y-2"
              onSubmit={(e) => {
                e.preventDefault();
                if (!carrier.name.trim()) return;
                saveCarrier({ ...carrier, name: carrier.name.trim(), id: uid("t_") });
                setCarrier({ id: "", name: "", trackingUrl: "", active: true });
              }}
            >
              <input className="input" placeholder="Nombre" value={carrier.name} onChange={(e) => setCarrier({ ...carrier, name: e.target.value })} />
              <input className="input" placeholder="URL de rastreo con {guia} (opcional)" value={carrier.trackingUrl} onChange={(e) => setCarrier({ ...carrier, trackingUrl: e.target.value })} />
              <button className="btn-outline w-full py-2"><Plus className="h-4 w-4" /> Agregar transportadora</button>
            </form>
            <ul className="mt-4 divide-y divide-neutral-100 text-sm">
              {carriers.map((c) => (
                <li key={c.id} className="flex items-center justify-between py-2">
                  <span>{c.name}{c.trackingUrl && <span className="block text-xs text-neutral-400">{c.trackingUrl}</span>}</span>
                  <button onClick={() => deleteCarrier(c.id)} className="rounded p-1.5 text-red-600 hover:bg-red-50" aria-label="Eliminar"><Trash2 className="h-4 w-4" /></button>
                </li>
              ))}
            </ul>
            <p className="mt-3 text-xs text-neutral-500">La integración automática con transportadoras (generación de guías) queda preparada para cuando se conecte el backend.</p>
          </Panel>
          <Panel title="Mensaje sin tarifa">
            <textarea className="input min-h-24" value={fallback} onChange={(e) => updateSettings({ shippingFallbackMessage: e.target.value })} />
            <p className="mt-1 text-xs text-neutral-500">Se muestra en el checkout cuando el destino no tiene tarifa.</p>
          </Panel>
        </div>
      </div>
    </>
  );
}
