"use client";

import Link from "next/link";
import { Lock } from "lucide-react";
import { useEffect, useState } from "react";
import { Instagram } from "./InstagramIcon";
import { FacebookIcon, XIcon } from "./SocialIcons";
import { useShop } from "@/lib/store/shop";
import { waGeneral } from "@/lib/whatsapp";
import { Logo } from "./Header";
import { WhatsAppIcon, WhatsAppLink } from "./WhatsAppButton";

export function Newsletter() {
  const subscribe = useShop((s) => s.subscribe);
  const [email, setEmail] = useState("");
  const [consent, setConsent] = useState(false);
  const [msg, setMsg] = useState<{ ok: boolean; text: string } | null>(null);
  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) return setMsg({ ok: false, text: "Escribe un correo válido." });
    if (!consent) return setMsg({ ok: false, text: "Debes autorizar el tratamiento de tus datos." });
    const added = subscribe(email);
    setMsg({ ok: true, text: added ? "¡Listo! Te avisaremos de novedades y promociones." : "Este correo ya está suscrito." });
    setEmail("");
  };
  return (
    <form onSubmit={submit} className="w-full max-w-md" noValidate>
      <p className="font-display text-2xl font-bold uppercase">Recibe novedades</p>
      <p className="mt-1 text-sm text-white/60">Lanzamientos y promociones. Opcional, puedes darte de baja cuando quieras.</p>
      <div className="mt-4 flex gap-2">
        <input
          type="email"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="Tu correo electrónico"
          aria-label="Correo electrónico"
          className="min-w-0 flex-1 rounded-full border border-white/30 bg-transparent px-4 py-2.5 text-sm outline-none focus:border-kova-gold"
        />
        <button className="btn-gold px-5">Suscribirme</button>
      </div>
      <label className="mt-3 flex items-start gap-2 text-xs text-white/60">
        <input type="checkbox" checked={consent} onChange={(e) => setConsent(e.target.checked)} className="mt-0.5 accent-[#cdaa73]" />
        <span>
          Autorizo el tratamiento de mis datos según la{" "}
          <Link href="/info/privacidad" className="underline">política de privacidad</Link>.
        </span>
      </label>
      {msg && <p className={`mt-2 text-xs ${msg.ok ? "text-kova-gold" : "text-red-400"}`} role="status">{msg.text}</p>}
    </form>
  );
}

export function Footer() {
  const settings = useShop((s) => s.settings);
  return (
    <footer className="mt-auto bg-black text-white">
      <div className="container-k grid gap-10 py-14 md:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1fr_1fr]">
        <div>
          <Logo className="h-28 w-28" />
          <p className="mt-2 max-w-xs text-sm text-white/60">
            KOVA es una marca de moda colombiana con prendas, calzado y accesorios para expresar tu personalidad a través de tu estilo.
          </p>
          <div className="mt-5 flex gap-3">
            <a
              href={settings.instagramUrl}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={`Instagram ${settings.instagramUser}`}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:border-kova-gold hover:text-kova-gold"
            >
              <Instagram className="h-5 w-5" />
            </a>
            {settings.facebookUrl && (
              <a
                href={settings.facebookUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Facebook"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:border-kova-gold hover:text-kova-gold"
              >
                <FacebookIcon className="h-5 w-5" />
              </a>
            )}
            {settings.xUrl && (
              <a
                href={settings.xUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="X (Twitter)"
                className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:border-kova-gold hover:text-kova-gold"
              >
                <XIcon className="h-4 w-4" />
              </a>
            )}
            <WhatsAppLink
              text={waGeneral()}
              className="grid h-10 w-10 place-items-center rounded-full border border-white/30 hover:border-kova-gold hover:text-kova-gold"
            >
              <WhatsAppIcon className="h-5 w-5" />
            </WhatsAppLink>
          </div>
        </div>
        <FooterCol
          title="Comprar"
          links={[
            ["Hombre", "/tienda/hombre"],
            ["Mujer", "/tienda/mujer"],
            ["Calzado", "/tienda/calzado"],
            ["Ropa", "/tienda/ropa"],
            ["Accesorios", "/tienda/accesorios"],
            ["Ofertas", "/tienda/ofertas"],
          ]}
        />
        <FooterCol
          title="Atención al cliente"
          links={[
            ["Mi pedido", "/cuenta"],
            ["Información de envíos", "/info/envios"],
            ["Cambios y devoluciones", "/info/cambios-y-devoluciones"],
            ["Preguntas frecuentes", "/info/preguntas-frecuentes"],
          ]}
        >
          <li>
            <WhatsAppLink text={waGeneral()} className="text-sm text-white/60 hover:text-white">
              WhatsApp {settings.whatsappNumber ? "" : "(pendiente)"}
            </WhatsAppLink>
          </li>
          <li>
            <a href={settings.instagramUrl} target="_blank" rel="noopener noreferrer" className="text-sm text-white/60 hover:text-white">
              Instagram {settings.instagramUser}
            </a>
          </li>
          {settings.email && (
            <li>
              <a href={`mailto:${settings.email}`} className="text-sm text-white/60 hover:text-white">{settings.email}</a>
            </li>
          )}
        </FooterCol>
        <FooterCol
          title="Legal"
          links={[
            ["Política de privacidad", "/info/privacidad"],
            ["Términos y condiciones", "/info/terminos-y-condiciones"],
          ]}
        />
      </div>
      <div className="border-t border-white/10">
        <div className="container-k flex flex-col items-start justify-between gap-6 py-10 lg:flex-row lg:items-end">
          <Newsletter />
          <div className="text-xs text-white/50 lg:text-right">
            <p className="font-display text-base font-bold uppercase tracking-[0.25em] text-kova-gold">Estilo en cada paso</p>
            <p className="mt-1">Pago exclusivamente contraentrega · Envíos en Colombia según cobertura</p>
            <p className="mt-1">
              © <Year /> KOVA. Todos los derechos reservados.
              <span className="mx-2 text-white/20">·</span>
              <Link
                href="/admin"
                rel="nofollow"
                prefetch={false}
                className="inline-flex items-center gap-1 text-white/40 underline-offset-2 hover:text-kova-gold hover:underline"
              >
                <Lock className="h-3 w-3" aria-hidden="true" />
                Administrador
              </Link>
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}

function FooterCol({ title, links, children }: { title: string; links: [string, string][]; children?: React.ReactNode }) {
  return (
    <div>
      <p className="mb-4 text-xs font-bold uppercase tracking-[0.2em] text-kova-gold">{title}</p>
      <ul className="space-y-2.5">
        {links.map(([l, h]) => (
          <li key={h}>
            <Link href={h} className="text-sm text-white/60 hover:text-white">{l}</Link>
          </li>
        ))}
        {children}
      </ul>
    </div>
  );
}

/** Año actual calculado en el navegador (evita fijarlo durante la compilación). */
function Year() {
  const [y, setY] = useState<number | null>(null);
  useEffect(() => {
    const id = requestAnimationFrame(() => setY(new Date().getFullYear()));
    return () => cancelAnimationFrame(id);
  }, []);
  return <>{y ?? ""}</>;
}
