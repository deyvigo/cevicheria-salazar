Página de inicio (`/`):

- **Hero** (HU-45): fotos de ceviche en carrusel con el título y el enlace a la carta fijos encima.
- **Los favoritos de la casa** (HU-46): bento de 5 platos de `GET /api/products/featured`. Primero los más vendidos de los últimos 30 días (solo pedidos pagados, como Reportes) (con la etiqueta "Más vendido"); las casillas que faltan se completan con los mejor calificados y luego los más recientes. Solo entran platos que se pueden pedir, y la sección no se muestra si hay menos de 3.

## Fotos del hero

Se guardan en Garage y se administran desde el panel, en **Carrusel de inicio** (agregar, quitar y ordenar, de 1 a 8 fotos). El hero las lee de `GET /api/hero-slides`, cada una en dos anchos (1200 y 2000 px) para el `srcset`. En desarrollo y en el servidor de prueba, el carrusel empieza con las 3 fotos de ejemplo de `seed-images/hero/` (créditos en `seed-images/CREDITS.md`); en producción empieza vacío.
