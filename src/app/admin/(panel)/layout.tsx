import { Suspense } from "react";
import { PanelShell } from "@/components/admin/PanelShell";

export default function PanelLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<p className="p-8 text-sm text-neutral-400">Cargando panel…</p>}>
      <PanelShell>{children}</PanelShell>
    </Suspense>
  );
}
