# KOVA — Tienda online

**Estilo en cada paso.** Tienda de moda (ropa, calzado y accesorios) para Colombia con pago **exclusivamente contraentrega**.

Stack: Next.js 16 (App Router) · React 19 · TypeScript · Tailwind CSS 4 · Zustand.

> **Estado actual: modo demostración sin backend.** El catálogo, el carrito, el checkout, los pedidos y el panel admin funcionan completos, pero los datos se guardan en el navegador (localStorage). Ver [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md) para conectar Supabase/PostgreSQL.

## Puesta en marcha

```bash
cd web
npm install
cp .env.example .env.local   # completar credenciales (ya existe un .env.local generado)
npm run dev                  # http://localhost:3001
```

Producción local: `npm run build && npm start`.

## Documentación

- [docs/ADMINISTRACION.md](docs/ADMINISTRACION.md): cómo administrar la tienda (productos, pedidos, inventario, banners, envíos, WhatsApp).
- [docs/PUBLICACION.md](docs/PUBLICACION.md): cómo publicar en internet.
- [docs/ARQUITECTURA.md](docs/ARQUITECTURA.md): estructura del código y plan para conectar el backend.

## Estructura

```
src/
  app/(tienda)/      Páginas públicas: inicio, tienda, producto, carrito, checkout, pedido, cuenta, info
  app/admin/         Panel administrativo (protegido por proxy.ts + cookie firmada)
  app/api/admin/     Login / logout del administrador (servidor)
  components/        UI reutilizable (layout, producto, carrito, home, catálogo, admin)
  lib/types.ts       Modelo de datos
  lib/store/         Capa de datos (hoy: navegador; mañana: API/Supabase)
  lib/seed/          Catálogo y contenido inicial de demostración
  lib/catalog.ts     Filtros, orden, búsqueda, categorías, tarifas de envío
  lib/whatsapp.ts    Mensajes automáticos de WhatsApp
  proxy.ts           Protección de rutas /admin
public/brand/        Logotipo oficial
```
