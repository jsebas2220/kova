# Manual de administración — KOVA

Panel: `https://tu-dominio/admin` (en local: http://localhost:3001/admin).
Las credenciales están en el archivo `.env.local` (`ADMIN_EMAIL` y `ADMIN_PASSWORD`). Para cambiarlas, edita ese archivo y reinicia el servidor.

> **Importante (modo sin backend):** los datos del panel se guardan en el navegador donde se editan. Administra siempre desde el mismo computador y navegador, y descarga respaldos con frecuencia (Configuración > Descargar respaldo). Los pedidos de los clientes llegan por **WhatsApp** con todos sus datos hasta que se conecte la base de datos.

## Primeros pasos (antes de vender)

1. **WhatsApp y redes sociales:** se configuran en el archivo `config/tienda.json` (no en el panel), para que los vean todos los visitantes. WhatsApp: celular de 10 dígitos, con o sin 57. Facebook, X e Instagram: enlace completo con `https://`. Guarda el archivo y súbelo a GitHub; Render actualiza la tienda. Lo que quede vacío (`""`) no se muestra. El panel (Configuración) muestra los valores vigentes y un enlace para probar WhatsApp.
2. **Envíos:** escribe las tarifas reales por departamento o ciudad, con el tiempo estimado y la transportadora, en `config/envios.json` (hay ejemplos en `config/LEEME.txt`). Si un destino no tiene tarifa, el cliente ve “envío por confirmar”. La sección Envíos del panel muestra lo configurado y avisa si un departamento está mal escrito.
3. **Productos:** reemplaza los productos marcados **DEMO** por los reales (o edítalos y desmarca “Producto de demostración”).
4. **Banners:** copia las fotografías de campaña en `public/banners/` (computador 2400×1200 px; celular 1080×1600 px) y escribe su ruta y textos en `config/banners.json`.
5. **Categorías:** sube una foto para cada tarjeta de la página principal.
6. **Instagram:** copia hasta 6 fotos en `public/instagram/` para la sección “KOVA en tu día a día” (se recortan cuadradas solas).

> **Configuración por archivos.** WhatsApp, redes, correo, anuncios, opciones del checkout, banners, envíos y fotos de Instagram se configuran en `config/` y `public/instagram/` (no en el panel), para que todos los visitantes vean lo mismo. Después de editar, sube los cambios a GitHub y Render actualiza la tienda. El panel muestra los valores vigentes.
7. Revisa los textos legales en `src/lib/content/pages.ts`: completa los campos entre [corchetes] (razón social, NIT, correo, días para cambios).

## Productos

- **Crear:** Productos > Nuevo producto. Son obligatorios el nombre, la referencia, el precio, al menos un color y al menos una categoría.
- **Marca:** escribe la marca del producto (KOVA, Nike, Adidas…). Se muestra en la tarjeta y la ficha, y permite filtrar y buscar por marca.
- **Fotografías (recomendado: por carpetas):** copia las fotos en `public/productos/<MARCA>/<REFERENCIA>/` (1.jpg, 2.jpg, 3.jpg…) y ejecuta `npm run imagenes` (o reinicia `npm run dev`). Cada producto puede tener todas las fotos que quieras; la primera es la principal. Instrucciones completas en `public/productos/LEEME.txt`.
  - El formulario del producto muestra qué carpeta le corresponde y cuántas fotos encontró.
  - También puedes subir fotos desde el formulario. Si lo haces, tienen prioridad sobre las de la carpeta.
- **Tallas y colores:** cada combinación talla + color es una **variante** con su propio inventario.
- **Descuento:** escribe un “precio anterior” mayor al precio. La etiqueta OFERTA y el porcentaje se calculan solos.
- **Activar o desactivar:** el interruptor oculta el producto sin borrarlo.
- **Duplicar:** crea una copia inactiva y sin inventario, útil para productos parecidos.

## Pedidos

Estados: Nuevo → Pendiente de confirmación → Confirmado → En preparación → Despachado → En camino → **Entregado y pagado** / No entregado / Cancelado.

En el detalle de cada pedido puedes:
- Cambiar el estado (queda en el historial, con una nota opcional).
- Registrar la transportadora, el número de guía y las fechas de despacho y de entrega.
- Fijar el costo de envío si estaba “por confirmar”.
- Marcar el **pago recibido**: el estado “Entregado y pagado” lo marca automáticamente.
- Escribir al cliente por WhatsApp con el estado y la guía ya incluidos.

**Inventario automático:** al confirmar una compra se descuentan las unidades. Si el pedido pasa a *Cancelado* o *No entregado*, las unidades vuelven al inventario (una sola vez).

El **dashboard** separa las *ventas cobradas* (entregadas y pagadas) del valor *por cobrar* (pedidos en curso). Desde la lista de pedidos se puede **exportar a CSV** para Excel.

## Inventario

Inventario > ajusta las existencias por variante con los botones − / + o escribiendo la cantidad. Los filtros muestran las variantes agotadas y las de inventario bajo. El umbral de “bajo” se define en Configuración.

## Categorías

Crea, edita, elimina y reordena (flechas) categorías y subcategorías. La opción “Mostrar en la página principal” decide qué tarjetas aparecen en “Compra por categoría”. Eliminar una categoría no borra sus productos: solo los desvincula.

## Banners

Se configuran en `config/banners.json`; la sección Banners del panel muestra cómo quedaron.
- **principales:** carrusel principal, con título, descripción, dos botones con enlace e imágenes para computador y para celular.
- **promocionales:** bloques entre las secciones de la página principal.
- El orden del archivo es el orden en la página; `"visible": false` oculta un banner.

## Clientes

Lista generada a partir de los pedidos, identificando a cada cliente por su celular. Al hacer clic se ve el historial de compras. Solo el administrador autenticado puede ver estos datos.

## Respaldos

En Configuración > Respaldos:
- **Descargar respaldo:** guarda un archivo con todos los datos de la tienda.
- **Restaurar respaldo:** reemplaza los datos actuales por los de un archivo de respaldo.
- **Restablecer datos de demostración:** borra todo y vuelve al catálogo inicial.
