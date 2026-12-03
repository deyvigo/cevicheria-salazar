# Plan: HU-53 — Navegación y página de inicio en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/components/mobile-nav.tsx`**: `MobileNav`, un `<nav>` fijo (`md:hidden`, oculto al imprimir) con Inicio, Carta, Carrito (con contador) y Cuenta. Cuenta es el enlace "Ingresar" sin sesión o un botón con menú hacia arriba con sesión; el menú se cierra con Escape, al tocar fuera y al cambiar de ruta.
- **`src/features/auth/use-sign-out.ts`**: `useSignOut`, con la lógica de cerrar sesión y su estado de error; lo usan `Header` y `MobileNav`.
- **`src/components/header.tsx`**: bajo `md` solo logo y buscador (cuadrícula de dos columnas); "Carta", el carrito y la sesión se ocultan y viven en la barra.
- **`src/components/layout.tsx`**: monta `<MobileNav />` y añade un margen inferior (con el área segura) bajo `md`.
- **`src/components/notice-position.ts`**: `NOTICE_POSITION` sube a `bottom-24` bajo `md`.
- **`src/components/icons/`**: `home-icon`, `menu-icon` y `user-icon`.
- **`src/styles/tokens.css`**: bloque `@media (max-width: 767.98px)` que sobrescribe los `--type-*`.
- **`src/features/home/components/featured-bento.tsx`**: bajo `lg` el contenedor es una fila con `snap-x` y tarjetas de `w-60` y proporción 4:5; desde `lg` vuelve a la cuadrícula de 4 columnas.
- **Componentes del design system**: ninguno nuevo; solo tokens y utilities.

## Seguridad

- Ninguna: no hay entradas nuevas; el cierre de sesión usa el mismo endpoint.

## Decisiones

- **Un solo contenedor para el carrusel y la cuadrícula**, que cambia de `flex` a `grid` en `lg`, para no duplicar las tarjetas.
- **El estilo del tamaño de texto vive en `tokens.css`**, no en utilities responsive por componente, para que el cambio sea uno solo.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
- Nota en `AGENTS.md` sobre la escala móvil.
