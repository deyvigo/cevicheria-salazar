# Plan: HU-61 — Mis direcciones en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/features/perfil/my-addresses-page.tsx`**: los dos "Agregar dirección" (junto al título y en la lista vacía) con `w-full sm:w-auto`. El encabezado ya usa `flex-wrap`, así que bajo `sm` el botón pasa debajo del título.
- **`src/features/perfil/components/address-card.tsx`**: sin `flex-wrap` ni `justify-between`; el texto con `min-w-0 flex-1` y los botones con `flex-none`, para que queden siempre arriba a la derecha y el texto se parta a su lado.
- **Componentes del design system**: `Button`, `IconButton` y `Card`, sin cambios.

## Seguridad

- Ninguna.

## Decisiones

- **Solo CSS**: los tests existentes de la página siguen describiendo el comportamiento.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
