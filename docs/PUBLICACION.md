# Publicación — KOVA

## Opción recomendada: Vercel

1. Sube el proyecto a un repositorio privado de GitHub, con la carpeta `web` como raíz del proyecto. El archivo `.env.local` **no** se sube porque está en `.gitignore`.
2. En vercel.com: *Add New Project* → importa el repositorio → *Root Directory*: `web`.
3. En *Environment Variables* define:
   - `ADMIN_EMAIL`: el correo del administrador.
   - `ADMIN_PASSWORD`: una contraseña larga y única.
   - `ADMIN_SESSION_SECRET`: una cadena aleatoria de 64 caracteres, que se genera con `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.
   - `NEXT_PUBLIC_SITE_URL`: la URL final, por ejemplo `https://www.kova.com.co`.
   - Opcionales: `NEXT_PUBLIC_GA_ID` (Google Analytics 4) y `NEXT_PUBLIC_META_PIXEL_ID` (Meta Pixel).
4. *Deploy*. Después, en *Domains*, conecta el dominio propio.
5. En Google Search Console, verifica el dominio y envía `https://tu-dominio/sitemap.xml`.

## Otro servidor (VPS o hosting con Node.js 20 o superior)

```bash
cd web
npm ci
npm run build
npm start          # puerto 3000; usar PM2 o systemd y un proxy inverso (Nginx) con HTTPS
```

## Antes de publicar (checklist)

- [ ] Las credenciales de administrador son fuertes y `NEXT_PUBLIC_SITE_URL` tiene la URL correcta.
- [ ] El número de WhatsApp está configurado y probado.
- [ ] Hay tarifas de envío reales.
- [ ] Los productos demo fueron reemplazados y tienen fotos reales.
- [ ] Los textos legales están completos (`src/lib/content/pages.ts`) y revisados por un asesor.
- [ ] Los banners y las fotos de categorías e Instagram están cargados.
- [ ] Se hizo una compra de prueba de punta a punta.

> **Recuerda:** sin backend, cada navegador guarda su propia copia de los datos. Los cambios que hagas en el panel (productos, precios, banners) **solo los ves tú**: los visitantes ven el catálogo inicial del código. Para operar en producción con un catálogo editable compartido, conecta el backend ([ARQUITECTURA.md](ARQUITECTURA.md)) antes del lanzamiento.
