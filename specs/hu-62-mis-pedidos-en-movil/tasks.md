# Tareas: HU-62 — Mis pedidos y detalle del pedido en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Tarjeta de pedido con nombre y total arriba, progreso a todo el ancho y "Cancelar pedido" al final bajo 640 px; tres columnas desde 640 px — cubre: primera fila, progreso, cancelar, escritorio sin cambios, nombre largo — verificación: manual con capturas a 360, 700 y 1100 px; `tests/features/perfil/components/order-card.test.tsx` sigue pasando
- [x] Paginación compacta bajo 640 px con flechas y "Página N de M" — cubre: paginación, flechas deshabilitadas, carta y panel — verificación: `tests/components/pagination.test.tsx` y capturas a 360 y 700 px
- [x] Detalle del pedido: progreso sin etiquetas bajo 640 px, montos de la tabla en una línea y "Cancelar pedido" a todo el ancho — cubre: progreso del detalle, montos, cancelar en el detalle, detalle en escritorio — verificación: manual con capturas a 360 y 700 px (en camino, recojo pendiente, rechazado); `tests/features/perfil/components/delivery-progress.test.tsx`, `order-detail-page.test.tsx` y los tests de checkout siguen pasando
- [x] Revisar en el navegador Mis pedidos y el detalle de un pedido en móvil y escritorio, la confirmación de compra, y la paginación de la carta y del panel en móvil — cubre: todos los criterios — verificación: manual
