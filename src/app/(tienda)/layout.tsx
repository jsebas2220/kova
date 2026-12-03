import { AnnouncementBar, Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { CartDrawer } from "@/components/cart/CartDrawer";
import { WhatsAppFloat } from "@/components/layout/WhatsAppButton";
import { CartFavicon } from "@/components/layout/CartFavicon";
import { SITE } from "@/lib/config/site";

export default function StoreLayout({ children }: { children: React.ReactNode }) {
  const orgLd = {
    "@context": "https://schema.org",
    "@type": "ClothingStore",
    name: "KOVA",
    slogan: "Estilo en cada paso",
    url: SITE.url,
    logo: `${SITE.url}/brand/kova-logo.png`,
    sameAs: [SITE.instagram],
    address: { "@type": "PostalAddress", addressCountry: "CO" },
    paymentAccepted: "Contraentrega (efectivo al recibir)",
  };
  return (
    <>
      <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
      <a href="#contenido" className="sr-only focus:not-sr-only focus:absolute focus:z-50 focus:bg-white focus:p-3">
        Saltar al contenido
      </a>
      <AnnouncementBar />
      <Header />
      <main id="contenido" className="flex-1">
        {children}
      </main>
      <Footer />
      <CartDrawer />
      <WhatsAppFloat />
      <CartFavicon />
    </>
  );
}
