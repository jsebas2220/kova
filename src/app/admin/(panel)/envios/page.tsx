"use client";

import { AlertTriangle } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { formatCOP } from "@/lib/format";
import { RATE_WARNINGS } from "@/lib/config/tienda";
import { Empty, FileNote, PageHeader, Panel } from "@/components/admin/ui";

/** Tarifas y transportadoras. Se configuran en config/envios.json (iguales para todos los visitantes). */
export default function ShippingAdmin() {
  const rates = useShop((s) => s.shippingRates);
  const carriers = useShop((s) => s.carriers);
  const fallback = useShop((s) => s.settings.shippingFallbackMessage);
  const sorted = [...rates].sort((a, b) => a.department.localeCompare(b.department) || a.city.localeCompare(b.city));

  return (
    <>
      <PageHeader title="Envíos" subtitle="Cobertura, tarifas por destino, tiempos estimados y transportadoras" />
      <div className="mb-6 rounded-xl border border-blue-200 bg-blue-50 p-4 text-sm text-blue-900">
        La tienda busca primero una tarifa para la <strong>ciudad</strong> exacta; si no existe, usa la del <strong>departamento</strong> (ciudad
        vacía). Si no hay ninguna, el cliente ve “envío por confirmar” y el pedido se registra igual.
      </div>

      {RATE_WARNINGS.length > 0 && (
        <div className="mb-6 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-800">
          <p className="flex items-center gap-2 font-semibold"><AlertTriangle className="h-4 w-4" /> Revisa config/envios.json</p>
          <ul className="mt-1 list-disc pl-5">{RATE_WARNINGS.map((w) => <li key={w}>{w}: esa tarifa no se aplicará.</li>)}</ul>
        </div>
      )}

      <div className="space-y-6">
        <Panel title={`Tarifas (${rates.length})`}>
          {sorted.length === 0 ? (
            <Empty>Sin tarifas: todos los destinos muestran “envío por confirmar”.</Empty>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead className="text-left text-xs uppercase tracking-wider text-neutral-500">
                  <tr><th className="py-2">Departamento</th><th>Ciudad</th><th>Tarifa</th><th>Tiempo</th><th>Transportadora</th><th>Estado</th></tr>
                </thead>
                <tbody className="divide-y divide-neutral-100">
                  {sorted.map((r) => (
                    <tr key={r.id} className={r.active ? "" : "opacity-50"}>
                      <td className="py-2">{r.department}</td>
                      <td>{r.city || <span className="text-neutral-400">Todo el departamento</span>}</td>
                      <td>{r.price === 0 ? "Gratis" : formatCOP(r.price)}</td>
                      <td>{r.estimatedDays || "—"}</td>
                      <td>{r.carrier || "—"}</td>
                      <td>{r.active ? "Activa" : "Inactiva"}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </Panel>

        <Panel title={`Transportadoras (${carriers.length})`}>
          {carriers.length === 0 ? (
            <Empty>Sin transportadoras configuradas.</Empty>
          ) : (
            <ul className="divide-y divide-neutral-100 text-sm">
              {carriers.map((c) => (
                <li key={c.id} className="flex justify-between gap-3 py-2">
                  <span className="font-medium">{c.name}</span>
                  <span className="break-all text-right text-xs text-neutral-500">{c.trackingUrl || "Sin enlace de rastreo"}</span>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Mensaje cuando el destino no tiene tarifa">
          <p className="text-sm text-neutral-700">{fallback}</p>
        </Panel>

        <FileNote file="envios.json">
          Tarifas y transportadoras. El mensaje de arriba está en <code className="font-mono">tienda.json</code> (&quot;mensajeEnvioSinTarifa&quot;).
          Hay ejemplos listos para copiar en <code className="font-mono">config/LEEME.txt</code>.
        </FileNote>
      </div>
    </>
  );
}
