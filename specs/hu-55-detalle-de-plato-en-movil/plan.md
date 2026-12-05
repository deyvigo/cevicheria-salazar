# Plan: HU-55 — El detalle de plato en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`catalogo/product-detail-page.tsx`**: la cuadrícula `grid-cols-[3fr_2fr]` (contenido y esqueleto) pasa a aplicarse desde `md`; bajo `md` es una columna con `gap-6`. La compra deja `mt-auto` solo desde `md`. Menos margen vertical en móvil.
- **`catalogo/components/product-gallery.tsx`**: la fila de miniaturas es desplazable de lado (`overflow-x-auto`, sin barra visible) y cada miniatura no se encoge.
- **`catalogo/components/review-filters.tsx`**: bajo `md` una fila desplazable que llega al borde de la pantalla; desde `md` envuelve como antes.
- **`catalogo/components/reviews-section.tsx`**: menos separación superior en móvil.
- **Componentes del design system**: ninguno nuevo.

## Seguridad

- Ninguna.

## Decisiones

- **Solo CSS**: no cambia el marcado ni las transiciones compartidas (view transitions) entre la carta y el detalle.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
