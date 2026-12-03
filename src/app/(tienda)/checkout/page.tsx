"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useMemo, useRef, useState } from "react";
import { Lock, Wallet } from "lucide-react";
import { useShop } from "@/lib/store/shop";
import { useCart } from "@/lib/store/cart";
import { useCartView } from "@/lib/store/cart-view";
import { useHydrated } from "@/lib/store/hydration";
import { DEPARTMENTS } from "@/lib/colombia";
import { findShippingRate } from "@/lib/catalog";
import { formatCOP } from "@/lib/format";
import type { Customer } from "@/lib/types";
import { ProductImage } from "@/components/product/ProductImage";
import { imagesOf } from "@/lib/product-media";

type Errors = Partial<Record<keyof Customer | "terms", string>>;

const empty: Customer = {
  fullName: "", document: "", phone: "", email: "", department: "", city: "", neighborhood: "", address: "", notes: "",
};

function validate(c: Customer, requireDoc: boolean, terms: boolean): Errors {
  const e: Errors = {};
  if (c.fullName.trim().split(/\s+/).length < 2 || c.fullName.trim().length < 5) e.fullName = "Escribe tu nombre y apellido.";
  if (requireDoc && !/^\d{5,12}$/.test(c.document?.trim() ?? "")) e.document = "Número de documento inválido (solo números).";
  if (!/^3\d{9}$/.test(c.phone.replace(/\D/g, ""))) e.phone = "Celular colombiano de 10 dígitos que empiece por 3.";
  if (c.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(c.email)) e.email = "Correo electrónico inválido.";
  if (!c.department) e.department = "Selecciona el departamento.";
  if (c.city.trim().length < 2) e.city = "Escribe la ciudad o municipio.";
  if (c.neighborhood.trim().length < 2) e.neighborhood = "Escribe el barrio.";
  if (c.address.trim().length < 6) e.address = "Escribe la dirección completa.";
  if (!terms) e.terms = "Debes aceptar la política de datos y las condiciones de compra.";
  return e;
}

export default function CheckoutPage() {
  const hydrated = useHydrated();
  const router = useRouter();
  const { items, subtotal, discount, hasStockIssues } = useCartView();
  const settings = useShop((s) => s.settings);
  const rates = useShop((s) => s.shippingRates);
  const placeOrder = useShop((s) => s.placeOrder);
  const [c, setC] = useState<Customer>(empty);
  const [terms, setTerms] = useState(false);
  const [errors, setErrors] = useState<Errors>({});
  const [serverError, setServerError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const lock = useRef(false);

  const rate = useMemo(() => (c.department && c.city ? findShippingRate(rates, c.department, c.city) : null), [rates, c.department, c.city]);
  const shipping = rate?.price ?? null;
  const total = subtotal + (shipping ?? 0);

  useEffect(() => {
    if (hydrated && items.length === 0 && !lock.current) router.replace("/carrito");
  }, [hydrated, items.length, router]);

  if (!hydrated || items.length === 0) return <div className="container-k py-32 text-center text-neutral-400">Cargando…</div>;

  const set = <K extends keyof Customer>(k: K, v: Customer[K]) => {
    setC((x) => ({ ...x, [k]: v }));
    if (errors[k]) setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (lock.current) return; // evita doble clic
    const errs = validate(c, settings.requireDocument, terms);
    setErrors(errs);
    if (Object.keys(errs).length) {
      document.getElementById(`f-${Object.keys(errs)[0]}`)?.focus();
      return;
    }
    lock.current = true;
    setSubmitting(true);
    setServerError(null);
    const key = useCart.getState().ensureCheckoutKey();
    const clean: Customer = {
      ...c,
      fullName: c.fullName.trim(),
      phone: c.phone.replace(/\D/g, ""),
      email: c.email?.trim() || undefined,
      document: settings.requireDocument ? c.document?.trim() : undefined,
      notes: c.notes?.trim() || undefined,
    };
    const res = placeOrder({
      idempotencyKey: key,
      customer: clean,
      lines: useCart.getState().lines,
      acceptedTerms: terms,
    });
    if (!res.ok) {
      lock.current = false;
      setSubmitting(false);
      setServerError(res.error);
      return;
    }
    useCart.getState().clear();
    useCart.getState().resetCheckoutKey();
    router.replace(`/pedido/${res.order.number}`);
  };

  return (
    <div className="container-k py-10">
      <div className="flex items-center gap-2 text-xs text-neutral-500"><Lock className="h-3.5 w-3.5" /> Checkout seguro · Sin pagos en línea</div>
      <h1 className="font-display mt-2 text-4xl font-extrabold uppercase sm:text-5xl">Finalizar pedido</h1>

      <div className="mt-4 flex items-center gap-3 rounded-xl bg-black p-4 text-white">
        <Wallet className="h-7 w-7 shrink-0 text-kova-gold" />
        <div>
          <p className="font-display text-xl font-bold uppercase">Compra ahora y paga cuando recibas</p>
          <p className="text-xs text-white/70">Único método de pago: contraentrega. No te pediremos datos bancarios ni pagos anticipados.</p>
        </div>
      </div>

      <form onSubmit={submit} noValidate className="mt-8 grid gap-10 lg:grid-cols-[1fr_420px]">
        <div className="space-y-8">
          <fieldset className="space-y-4">
            <legend className="font-display mb-2 text-2xl font-bold uppercase">1. Tus datos</legend>
            <Field id="fullName" label="Nombre completo *" error={errors.fullName}>
              <input id="f-fullName" className="input" autoComplete="name" value={c.fullName} onChange={(e) => set("fullName", e.target.value)} />
            </Field>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="phone" label="Celular *" error={errors.phone}>
                <input id="f-phone" className="input" type="tel" inputMode="numeric" autoComplete="tel" placeholder="3001234567" value={c.phone} onChange={(e) => set("phone", e.target.value.replace(/[^\d\s]/g, "").slice(0, 13))} />
              </Field>
              <Field id="email" label="Correo electrónico (opcional)" error={errors.email}>
                <input id="f-email" className="input" type="email" autoComplete="email" value={c.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
            </div>
            {settings.requireDocument && (
              <Field id="document" label="Número de documento *" error={errors.document} hint="Requerido por la transportadora para la entrega.">
                <input id="f-document" className="input" inputMode="numeric" value={c.document} onChange={(e) => set("document", e.target.value.replace(/\D/g, ""))} />
              </Field>
            )}
          </fieldset>

          <fieldset className="space-y-4">
            <legend className="font-display mb-2 text-2xl font-bold uppercase">2. Dirección de entrega</legend>
            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="department" label="Departamento *" error={errors.department}>
                <select
                  id="f-department"
                  className="input"
                  value={c.department}
                  onChange={(e) => {
                    const d = DEPARTMENTS.find((x) => x.name === e.target.value);
                    set("department", e.target.value);
                    if (d && !c.city) set("city", d.capital);
                  }}
                >
                  <option value="">Selecciona…</option>
                  {DEPARTMENTS.map((d) => <option key={d.name}>{d.name}</option>)}
                </select>
              </Field>
              <Field id="city" label="Ciudad o municipio *" error={errors.city}>
                <input id="f-city" className="input" autoComplete="address-level2" value={c.city} onChange={(e) => set("city", e.target.value)} />
              </Field>
            </div>
            <Field id="neighborhood" label="Barrio *" error={errors.neighborhood}>
              <input id="f-neighborhood" className="input" value={c.neighborhood} onChange={(e) => set("neighborhood", e.target.value)} />
            </Field>
            <Field id="address" label="Dirección completa *" error={errors.address} hint="Ej: Calle 10 # 20-30, apto 501, torre 2">
              <input id="f-address" className="input" autoComplete="street-address" value={c.address} onChange={(e) => set("address", e.target.value)} />
            </Field>
            <Field id="notes" label="Indicaciones adicionales de entrega (opcional)">
              <textarea id="f-notes" className="input min-h-20" value={c.notes} onChange={(e) => set("notes", e.target.value)} placeholder="Punto de referencia, horario preferido, etc." />
            </Field>
          </fieldset>

          <fieldset>
            <legend className="font-display mb-3 text-2xl font-bold uppercase">3. Método de pago</legend>
            <div className="flex items-start gap-3 rounded-xl border-2 border-black p-4">
              <span className="mt-0.5 grid h-5 w-5 place-items-center rounded-full border-2 border-black"><span className="h-2.5 w-2.5 rounded-full bg-black" /></span>
              <div>
                <p className="font-bold">Pago contraentrega</p>
                <p className="text-sm text-neutral-600">Pagas el total al transportador cuando recibes tu pedido. Es el único método disponible.</p>
              </div>
            </div>
          </fieldset>
        </div>

        <aside className="h-fit space-y-5 rounded-2xl bg-kova-sand p-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-bold uppercase">4. Revisa tu pedido</h2>
          <ul className="max-h-80 space-y-4 overflow-y-auto pr-1">
            {items.map((i) => (
              <li key={i.variant.id} className="flex gap-3">
                <div className="relative w-16 shrink-0">
                  <div className="relative aspect-[4/5] overflow-hidden rounded-md bg-white">
                    <ProductImage src={imagesOf(i.product)[0]} alt={i.product.name} kind={i.product.kind} color={i.colorHex} sizes="64px" />
                  </div>
                  <span className="absolute -right-1 -top-1 grid h-5 w-5 place-items-center rounded-full bg-black text-[10px] font-bold text-white">{i.quantity}</span>
                </div>
                <div className="min-w-0 flex-1 text-sm">
                  <p className="font-semibold leading-tight">{i.product.name}</p>
                  <p className="text-xs text-neutral-600">Talla: {i.variant.size} · Color: {i.variant.color}</p>
                  <p className="text-xs text-neutral-600">{i.quantity} x {formatCOP(i.unitPrice)}</p>
                  {i.quantity > i.available && <p className="text-xs text-red-600">Solo quedan {i.available}.</p>}
                </div>
                <p className="text-sm font-semibold">{formatCOP(i.lineTotal)}</p>
              </li>
            ))}
          </ul>
          <dl className="space-y-2 border-t border-neutral-300 pt-4 text-sm">
            <div className="flex justify-between"><dt>Subtotal</dt><dd>{formatCOP(subtotal)}</dd></div>
            {discount > 0 && <div className="flex justify-between text-green-700"><dt>Descuentos incluidos</dt><dd>-{formatCOP(discount)}</dd></div>}
            <div className="flex justify-between gap-4">
              <dt>Envío</dt>
              <dd className="text-right">
                {!c.department || !c.city ? (
                  <span className="text-neutral-500">Ingresa tu destino</span>
                ) : shipping != null ? (
                  <>
                    {shipping === 0 ? "Gratis" : formatCOP(shipping)}
                    {rate?.estimatedDays && <span className="block text-xs text-neutral-500">Entrega estimada: {rate.estimatedDays}</span>}
                  </>
                ) : (
                  <span className="text-amber-700">Por confirmar</span>
                )}
              </dd>
            </div>
            {c.department && c.city && shipping == null && (
              <p className="text-xs text-neutral-600">{settings.shippingFallbackMessage}</p>
            )}
            <div className="flex justify-between border-t border-neutral-300 pt-3 text-lg font-bold">
              <dt>Total a pagar</dt>
              <dd>{formatCOP(total)}{shipping == null && <span className="block text-right text-xs font-normal text-neutral-500">+ envío por confirmar</span>}</dd>
            </div>
          </dl>
          <p className="rounded-lg bg-black px-3 py-3 text-center text-sm font-bold uppercase tracking-wide text-white">
            Tu pedido se paga al momento de recibirlo
          </p>

          <div>
            <label className="flex items-start gap-2.5 text-sm">
              <input id="f-terms" type="checkbox" checked={terms} onChange={(e) => { setTerms(e.target.checked); setErrors((x) => ({ ...x, terms: undefined })); }} className="mt-0.5 h-4 w-4 accent-black" />
              <span>
                Acepto la <Link href="/info/privacidad" target="_blank" className="underline">política de tratamiento de datos personales</Link> y los{" "}
                <Link href="/info/terminos-y-condiciones" target="_blank" className="underline">términos y condiciones de compra</Link>.
              </span>
            </label>
            {errors.terms && <p className="mt-1 text-xs text-red-600">{errors.terms}</p>}
          </div>

          {serverError && (
            <div role="alert" className="rounded-lg bg-red-50 p-3 text-sm text-red-700">
              {serverError} <Link href="/carrito" className="font-semibold underline">Ir al carrito</Link>
            </div>
          )}

          <button type="submit" disabled={submitting || hasStockIssues} className="btn-primary w-full py-4 text-base">
            {submitting ? "Registrando pedido…" : "Confirmar pedido"}
          </button>
          <p className="text-center text-xs text-neutral-500">Al confirmar, KOVA recibe tu orden y te contactará para validar los datos de entrega.</p>
        </aside>
      </form>
    </div>
  );
}

function Field({ id, label, error, hint, children }: { id: string; label: string; error?: string; hint?: string; children: React.ReactNode }) {
  return (
    <div>
      <label htmlFor={`f-${id}`} className="label">{label}</label>
      {children}
      {error ? <p className="mt-1 text-xs text-red-600">{error}</p> : hint ? <p className="mt-1 text-xs text-neutral-500">{hint}</p> : null}
    </div>
  );
}
