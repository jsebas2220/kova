import type { NextConfig } from "next";
import { PHASE_DEVELOPMENT_SERVER } from "next/constants";
import { spawn } from "node:child_process";

const nextConfig: NextConfig = {
  cacheComponents: true,
  partialPrefetching: true,
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
        as: "*.css",
      },
    },
  },
};

export default function config(phase: string): NextConfig {
  // En desarrollo vigila public/productos: al agregar una marca, versión o foto
  // se optimiza y aparece en la tienda sin reiniciar (ver scripts/sync-images.mjs).
  if (phase === PHASE_DEVELOPMENT_SERVER && !process.env.KOVA_CATALOG_WATCH) {
    process.env.KOVA_CATALOG_WATCH = "1";
    const child = spawn(process.execPath, ["scripts/sync-images.mjs", "--watch"], { stdio: "inherit" });
    process.on("exit", () => child.kill());
  }
  return nextConfig;
}
