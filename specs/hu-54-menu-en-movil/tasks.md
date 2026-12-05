# Tareas: HU-54 — La carta en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Categorías como chips con scroll horizontal y chip activo centrado, barra lateral desde `md` — cubre: chips, asomo, activo, escritorio — verificación: `tests/features/catalogo/components/category-list.test.tsx`
- [x] Fila de chips fija arriba y `main` en columna bajo `md` — cubre: fila fija — verificación: `tests/features/catalogo/catalog-page.test.tsx` y manual
- [x] Conteo corto y selector de orden compacto con etiqueta solo para lectores — cubre: conteo, orden — verificación: `tests/features/catalogo/components/sort-select.test.tsx`, `catalog-page.test.tsx`
- [x] Grilla de 2 columnas (3 desde `md`) y tarjeta con botones apilados — cubre: grilla, tarjeta, esqueletos — verificación: `product-grid.test.tsx`, `product-card.test.tsx`
- [x] Revisar en un celular real (chips, orden nativo, tarjetas) — cubre: criterios visuales — verificación: manual con `./scripts/dev.sh --lan`
