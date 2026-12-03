import Image from "next/image";
import type { ProductKind } from "@/lib/types";
import { Placeholder } from "./Placeholder";

/**
 * Muestra la fotografía del producto o, si no existe, la imagen genérica.
 * - Rutas locales (/productos/...) se optimizan con next/image.
 * - URLs externas o imágenes subidas desde el panel (data:) se muestran tal cual.
 */
export function ProductImage({
  src,
  alt,
  kind,
  color,
  className = "",
  sizes = "(max-width: 768px) 50vw, 25vw",
  priority,
}: {
  src?: string;
  alt: string;
  kind: ProductKind;
  color?: string;
  className?: string;
  sizes?: string;
  priority?: boolean;
}) {
  if (!src) return <Placeholder kind={kind} color={color} className={`h-full w-full ${className}`} />;
  if (src.startsWith("/")) {
    return (
      <Image src={src} alt={alt} fill sizes={sizes} priority={priority} className={`object-cover ${className}`} />
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img src={src} alt={alt} loading={priority ? "eager" : "lazy"} className={`h-full w-full object-cover ${className}`} />
  );
}
