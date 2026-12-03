# Arquitectura — KOVA

## Hoy: frontend completo, sin backend de datos

| Capa | Implementación actual |
|---|---|
| Interfaz | Next.js 16 App Router, React 19, Tailwind 4 |
| Datos | `src/lib/store/shop.ts` (Zustand persistido en localStorage) |
| Carrito y favoritos | `src/lib/store/cart.ts` (localStorage, se conservan al regresar) |
| Autenticación admin | Servidor: `api/admin/login` y una cookie httpOnly firmada con HMAC; `src/proxy.ts` protege `/admin/*` |
| SEO | Metadatos por página, JSON-LD (Organización, Producto, FAQ), `sitemap.xml`, `robots.txt`, Open Graph, URLs amigables |
| Analítica | GA4 y Meta Pixel opcionales, activados por variables de entorno |

Las credenciales del administrador nunca llegan al navegador.

### Decisiones clave
- **Contraentrega único:** no existe ningún código de pasarela de pago. `Order.paymentMethod` tiene el tipo literal `"contraentrega"`.
- **Inventario por variante:** cada combinación talla + color (`Variant`) tiene su propio stock. El checkout verifica las existencias y las descuenta. Los pedidos cancelados o no entregados las devuelven una sola vez (`stockReturned`).
- **Pedidos sin duplicados:** se usa una clave de idempotencia por checkout (`checkoutKey`) y un bloqueo contra doble clic.
- **Envíos:** se busca primero la tarifa de la ciudad y luego la del departamento; si no hay ninguna, el envío queda “por confirmar”. No hay tarifas inventadas.
- **Imágenes:** si un producto no tiene fotos se muestra una silueta genérica del tipo de producto, con el color seleccionado. Las fotos reales se cargan desde el panel.

### Limitación del modo actual
Cada navegador tiene su propia copia de los datos. Los pedidos de los clientes **no llegan** al panel del administrador; llegan por WhatsApp desde la página de confirmación.

## Siguiente paso: conectar Supabase (PostgreSQL)

1. Crear las tablas a partir de `src/lib/types.ts`: `products`, `variants`, `categories`, `banners`, `settings`, `shipping_rates`, `carriers`, `orders`, `order_items`, `order_events` y `subscribers`.
2. Configurar las políticas RLS: lectura pública de productos, categorías, banners y settings; escritura solo para el rol administrador; `orders` sin lectura pública.
3. Crear la orden en el **servidor** (Route Handler o Server Action) dentro de una **transacción**: validar el stock con `SELECT … FOR UPDATE`, descontar las unidades e insertar la orden con una restricción `UNIQUE(idempotency_key)`.
4. Reemplazar el cuerpo de las acciones de `useShop` por llamadas a la API, manteniendo las mismas firmas. La interfaz no cambia.
5. Leer el catálogo en Server Components (con `use cache`) para un SEO completo de los productos nuevos, y generar `sitemap.ts` desde la base de datos.
6. Pasar las imágenes a Supabase Storage. `ProductImage` ya acepta URLs `https://`; se debe agregar el dominio a `images.remotePatterns` en `next.config.ts`.
7. Reemplazar la autenticación admin por Supabase Auth con roles, si se necesitan varios usuarios.
8. Activar los respaldos automáticos de Supabase (PITR).
9. Opcional: integrar la API de las transportadoras para generar guías, y la Instagram Graph API para mostrar el feed real.
