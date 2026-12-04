# Plan: HU-62 — Mis pedidos y detalle del pedido en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/features/perfil/components/order-card.tsx`**: la tarjeta pasa de columnas a áreas de grilla (`grid-template-areas`), con el mismo orden en el DOM (nombre, progreso, total):
  - Bajo `sm`: `title price` / `progress progress` / `cancel cancel` con columnas `1fr auto`.
  - Desde `sm`: `title progress price` / `title progress cancel` con columnas `1fr auto 1fr`, que reproduce las tres columnas de antes.
  - La fila de `cancel` solo existe si el pedido está pendiente, para no sumar un espacio vacío.
  - "Cancelar pedido" sale del bloque del total a su propia área: `w-full` bajo `sm`, ancho natural y a la derecha desde `sm`.
  - El progreso pierde el `max-w-44` bajo `sm` y lo conserva desde `sm`.
- **`src/components/pagination.tsx`**: bajo `sm`, "Anterior" y "Siguiente" muestran `ChevronLeftIcon` y `ChevronRightIcon` y su texto queda solo para lectores de pantalla (`sr-only sm:not-sr-only`); los números van en un contenedor `hidden sm:contents` y en su lugar se muestra "Página N de M" (`sm:hidden`).
- **`src/features/perfil/components/delivery-progress.tsx`** (variante `lg`): las etiquetas de cada paso con `sr-only sm:not-sr-only`, para que bajo `sm` solo se vean los puntos y los lectores de pantalla las sigan leyendo.
- **`src/features/checkout/components/order-summary-table.tsx`**: `whitespace-nowrap` en las celdas de precio y subtotal.
- **`src/features/perfil/order-detail-page.tsx`**: "Cancelar pedido" con `w-full sm:w-auto`.
- **Componentes del design system**: `Card` y `Button`, sin cambios.

## Seguridad

- Ninguna.

## Decisiones

- **Áreas de grilla en vez de duplicar el botón** de cancelar: un solo botón en el DOM evita dos controles con el mismo nombre para lectores de pantalla y tests.
- **Texto "Página N de M" en vez de números reducidos**: con varias páginas ni siquiera "1 … 5 … 9" cabe con las flechas en 312 px.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
