"use client";

import { useEffect, useState } from "react";
import { Share2, X as Close } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { waGeneral, waLink } from "@/lib/whatsapp";
import { Instagram } from "./InstagramIcon";
import { FacebookIcon, XIcon } from "./SocialIcons";
import { WhatsAppIcon } from "./WhatsAppButton";

type Net = { key: string; label: string; href: string; bg: string; ring?: boolean; icon: React.ReactNode };

/**
 * Redes sociales flotantes en toda la tienda.
 * - Escritorio: columna fija al costado derecho, centrada; acompaña el desplazamiento
 *   y se oculta al llegar al pie de página (que ya muestra las redes).
 * - Celular: WhatsApp abajo a la derecha y un botón que despliega las demás redes.
 * Solo se muestran las redes con enlace configurado (Admin > Configuración).
 */
export function SocialFloat() {
  const s = useShop((st) => st.settings);
  const [open, setOpen] = useState(false);
  const [atFooter, setAtFooter] = useState(false);

  useEffect(() => {
    const footer = document.querySelector("footer");
    if (!footer) return;
    const obs = new IntersectionObserver(([e]) => setAtFooter(e.isIntersecting), { rootMargin: "0px 0px -80px 0px" });
    obs.observe(footer);
    return () => obs.disconnect();
  }, []);

  const wa = waLink(s.whatsappNumber, waGeneral());
  const social: Net[] = [
    s.instagramUrl && {
      key: "ig",
      label: `Instagram ${s.instagramUser}`,
      href: s.instagramUrl,
      bg: "linear-gradient(45deg, #feda75 0%, #fa7e1e 25%, #d62976 50%, #962fbf 75%, #4f5bd5 100%)",
      icon: <Instagram className="h-5 w-5" />,
    },
    s.facebookUrl && { key: "fb", label: "Facebook", href: s.facebookUrl, bg: "#1877F2", icon: <FacebookIcon className="h-5 w-5" /> },
    s.xUrl && { key: "x", label: "X (Twitter)", href: s.xUrl, bg: "#000000", ring: true, icon: <XIcon className="h-[18px] w-[18px]" /> },
  ].filter(Boolean) as Net[];
  const whatsapp: Net | null = wa
    ? { key: "wa", label: "Escríbenos por WhatsApp", href: wa, bg: "#25D366", icon: <WhatsAppIcon className="h-6 w-6" /> }
    : null;
  const all = whatsapp ? [...social, whatsapp] : social;
  if (!all.length) return null;

  const btn = (n: Net, size = "h-10 w-10") => (
    <a
      key={n.key}
      href={n.href}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={n.label}
      style={{ background: n.bg }}
      className={`group relative grid ${size} place-items-center rounded-full text-white shadow-lg transition hover:scale-110 ${n.ring ? "ring-1 ring-white/30" : ""}`}
    >
      {n.icon}
      <span className="pointer-events-none absolute right-full mr-3 hidden whitespace-nowrap rounded bg-black px-2 py-1 text-xs font-medium text-white opacity-0 shadow transition group-hover:opacity-100 lg:block">
        {n.label}
      </span>
    </a>
  );

  return (
    <>
      {/* Escritorio: columna lateral que acompaña la página */}
      <nav
        aria-label="Redes sociales"
        className={`fixed right-0 top-1/2 z-30 hidden -translate-y-1/2 flex-col gap-2.5 rounded-l-2xl bg-white/90 py-3 pl-2.5 pr-2 shadow-xl ring-1 ring-black/5 backdrop-blur transition-all duration-500 lg:flex ${
          atFooter ? "pointer-events-none translate-x-full opacity-0" : "animate-[slideIn_.5s_ease-out]"
        }`}
      >
        {all.map((n) => btn(n, "h-10 w-10"))}
      </nav>

      {/* Celular y tableta */}
      <div className="fixed bottom-5 right-5 z-30 flex flex-col items-end gap-3 lg:hidden">
        {open && social.map((n) => <div key={n.key} className="animate-[fadeIn_.2s_ease-out]">{btn(n, "h-11 w-11")}</div>)}
        {social.length > 0 && (
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-label={open ? "Cerrar redes sociales" : "Ver redes sociales"}
            className="grid h-11 w-11 place-items-center rounded-full bg-black text-white shadow-lg ring-1 ring-kova-gold/60"
          >
            {open ? <Close className="h-5 w-5" /> : <Share2 className="h-5 w-5" />}
          </button>
        )}
        {whatsapp && btn(whatsapp, "h-14 w-14")}
      </div>
    </>
  );
}
