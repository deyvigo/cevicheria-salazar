# Plan: HU-54 — La carta en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`catalogo/components/category-list.tsx`**: el mismo `<nav>` y los mismos enlaces; bajo `md` la lista es una fila con scroll horizontal y chips (`rounded-full`, borde), y desde `md` la columna actual. Un efecto centra el chip activo con `scrollIntoView({ inline: 'center' })` (con guarda por si no existe, como en jsdom).
- **`catalogo/catalog-page.tsx`**: `main` en columna bajo `md`; el `aside` es fijo arriba (`sticky top-0`, fondo `bg-bg`) y la barra lateral desde `md`. El conteo tiene una versión corta bajo `md`.
- **`catalogo/components/sort-select.tsx`**: etiqueta `sr-only` bajo `md`, `h-10`.
- **`catalogo/components/product-grid.tsx`**: bajo `md` los platos se reparten alternando entre dos columnas (el 1.º, 3.º, 5.º a la izquierda y el 2.º, 4.º, 6.º a la derecha) para que no queden huecos bajo las tarjetas más cortas y se mantenga la lectura de izquierda a derecha; desde `md` es la grilla de 3 columnas de siempre, decidida con `useMediaQuery('(min-width: 768px)')` (`src/lib/use-media-query.ts`). Los esqueletos usan `grid-cols-2` / `md:grid-cols-3`.
- **`catalogo/components/product-card.tsx`**: la tarjeta pasa a ser un `Card` con los botones en el flujo normal (ya no superpuestos con un espacio reservado), de modo que cada tarjeta mide lo que su contenido; el enlace cubre toda la tarjeta con su `::after` y los botones, apilados bajo `md`, quedan por encima. Las tarjetas de una fila pueden tener alturas distintas.
- **Componentes del design system**: ninguno nuevo; tokens y utilities.

## Seguridad

- Ninguna.

## Decisiones

- **Mismo marcado, distinto CSS**: no se duplican componentes por tamaño de pantalla.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
