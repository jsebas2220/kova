import type { ReactNode } from "react";
import type { ProductKind } from "@/lib/types";

// Imágenes GENÉRICAS de demostración (silueta por tipo de producto).
// Se muestran mientras el producto no tenga fotografías reales cargadas.

const shapes: Record<ProductKind, ReactNode> = {
  tenis: (
    <>
      <path d="M62 318 Q66 262 104 246 L168 220 Q190 210 206 226 L244 258 Q286 272 326 282 Q350 290 350 314 L350 322 L62 322 Z" />
      <path d="M58 318 L354 318 Q356 344 334 346 L80 346 Q58 344 58 318 Z" fill="#fff" stroke="currentColor" strokeWidth="5" />
      <g stroke="#fff" strokeWidth="5" strokeLinecap="round" opacity=".8">
        <path d="M190 236 L208 256" /><path d="M176 244 L194 264" /><path d="M162 252 L180 272" />
      </g>
      <path d="M104 290 Q170 262 248 276" stroke="#fff" strokeWidth="6" fill="none" opacity=".5" strokeLinecap="round" />
    </>
  ),
  camiseta: (
    <path d="M122 140 L170 118 Q200 142 230 118 L278 140 L332 192 L296 228 L270 206 L270 384 L130 384 L130 206 L104 228 L68 192 Z" />
  ),
  sudadera: (
    <>
      <path d="M125 150 L165 126 Q200 152 235 126 L275 150 Q306 170 314 232 L330 362 L294 368 L280 252 L276 388 L124 388 L120 252 L106 368 L70 362 L86 232 Q94 170 125 150 Z" />
      <path d="M160 130 Q200 66 240 130 Q200 168 160 130 Z" opacity=".75" />
      <rect x="150" y="290" width="100" height="50" rx="10" fill="#000" opacity=".12" />
    </>
  ),
  chaqueta: (
    <>
      <path d="M125 150 L170 122 L200 150 L230 122 L275 150 Q306 170 314 232 L330 362 L294 368 L280 252 L276 388 L124 388 L120 252 L106 368 L70 362 L86 232 Q94 170 125 150 Z" />
      <path d="M200 150 L200 388" stroke="#000" strokeOpacity=".25" strokeWidth="4" />
      <path d="M170 122 L200 176 L230 122" fill="none" stroke="#000" strokeOpacity=".2" strokeWidth="5" />
    </>
  ),
  pantalon: (
    <>
      <path d="M138 110 L262 110 L278 392 L216 392 L200 196 L184 392 L122 392 Z" />
      <rect x="136" y="108" width="128" height="20" fill="#000" opacity=".15" />
    </>
  ),
  gorra: (
    <>
      <path d="M104 300 Q104 186 214 180 Q322 186 322 300 Z" />
      <path d="M296 288 Q372 288 362 320 Q302 334 236 304 Z" opacity=".85" />
      <circle cx="214" cy="182" r="8" />
      <path d="M214 184 L214 300" stroke="#000" strokeOpacity=".15" strokeWidth="4" />
    </>
  ),
  bolso: (
    <>
      <path d="M155 222 Q155 146 200 146 Q245 146 245 222" fill="none" stroke="currentColor" strokeWidth="13" />
      <path d="M116 218 L284 218 L300 392 L100 392 Z" />
    </>
  ),
  rinonera: (
    <>
      <path d="M108 292 L36 280 M292 292 L364 280" stroke="currentColor" strokeWidth="12" strokeLinecap="round" />
      <path d="M108 258 Q200 218 292 258 Q308 300 292 332 Q200 364 108 332 Q92 300 108 258 Z" />
      <path d="M124 270 Q200 240 276 270" stroke="#000" strokeOpacity=".25" strokeWidth="4" fill="none" />
    </>
  ),
  mochila: (
    <>
      <path d="M180 150 Q180 112 200 112 Q220 112 220 150" fill="none" stroke="currentColor" strokeWidth="10" />
      <rect x="128" y="146" width="144" height="238" rx="42" />
      <rect x="150" y="268" width="100" height="84" rx="16" fill="#000" opacity=".15" />
    </>
  ),
  accesorio: (
    <path d="M170 116 L240 116 L240 288 Q240 308 260 318 L306 338 Q332 354 316 380 Q300 396 268 384 L190 354 Q164 344 168 312 Z" />
  ),
};

export function Placeholder({
  kind,
  color = "#1a1a1a",
  label = true,
  className = "",
}: {
  kind: ProductKind;
  color?: string;
  label?: boolean;
  className?: string;
}) {
  const light = isLight(color);
  return (
    <svg
      viewBox="0 0 400 500"
      className={className}
      role="img"
      aria-label={`Imagen de demostración: ${kind}`}
      preserveAspectRatio="xMidYMid slice"
    >
      <rect width="400" height="500" fill="#F2F1EE" />
      <ellipse cx="200" cy="420" rx="130" ry="14" fill="#000" opacity=".06" />
      <g
        fill={color}
        color={color}
        stroke={light ? "#9a9a9a" : "none"}
        strokeWidth={light ? 2 : 0}
      >
        {shapes[kind]}
      </g>
      {label && (
        <text x="200" y="470" textAnchor="middle" fontSize="13" letterSpacing="4" fill="#A8A8A8" fontFamily="sans-serif">
          IMAGEN DEMO
        </text>
      )}
    </svg>
  );
}

function isLight(hex: string) {
  const h = hex.replace("#", "");
  if (h.length !== 6) return false;
  const r = parseInt(h.slice(0, 2), 16),
    g = parseInt(h.slice(2, 4), 16),
    b = parseInt(h.slice(4, 6), 16);
  return 0.299 * r + 0.587 * g + 0.114 * b > 215;
}
