import type { Metadata, Viewport } from "next";
import { Barlow_Condensed, Inter } from "next/font/google";
import "./globals.css";
import { SITE } from "@/lib/config/site";
import { StoreHydrator } from "@/lib/store/hydration";
import { Analytics } from "@/components/layout/Analytics";
import { StorageAlert } from "@/components/layout/StorageAlert";

const body = Inter({ variable: "--font-body", subsets: ["latin"], display: "swap" });
const display = Barlow_Condensed({
  variable: "--font-display-family",
  subsets: ["latin"],
  weight: ["500", "600", "700", "800"],
  display: "swap",
});

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "KOVA | Estilo en cada paso — Tienda de ropa y tenis online en Colombia",
    template: "%s | KOVA",
  },
  description: SITE.description,
  keywords: SITE.keywords,
  applicationName: "KOVA",
  openGraph: {
    type: "website",
    locale: "es_CO",
    siteName: "KOVA",
    title: "KOVA | Estilo en cada paso",
    description: SITE.description,
    images: [{ url: "/brand/kova-logo.png", width: 433, height: 433, alt: "KOVA - Estilo en cada paso" }],
  },
  twitter: { card: "summary", title: "KOVA | Estilo en cada paso", description: SITE.description },
  alternates: { canonical: "/" },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="es-CO" className={`${body.variable} ${display.variable} h-full antialiased`}>
      <body className="flex min-h-full flex-col">
        <StoreHydrator />
        {children}
        <StorageAlert />
        <Analytics />
      </body>
    </html>
  );
}
