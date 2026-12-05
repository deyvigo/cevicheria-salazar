# Plan: HU-58 — Notificaciones compactas y scroll al inicio al navegar en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/components/notification.tsx`**: bajo `md`, `p-3`, `gap-2.5`, ícono `h-8 w-8` y título `text-label`; desde `md`, `p-4`, `gap-3`, `h-10 w-10` y `text-title-sm`.
- **`src/components/notice-position.ts`**: bajo `md` el contenedor ocupa el ancho (`inset-x-4`) y centra la notificación (`flex justify-center`), sin capturar los toques salvo en la notificación (`pointer-events-none` y `[&>*]:pointer-events-auto`); desde `md`, abajo a la derecha como antes. Se actualiza la nota de `AGENTS.md`.
- **`src/lib/use-scroll-to-top.ts`**: `useScrollToTop` se mueve aquí desde `features/checkout/` (su test, a `tests/lib/`) porque ahora lo usan dos features; `reclamos/complaint-page.tsx` lo llama al entrar.
- **`src/components/mobile-nav.tsx`**: los enlaces de la barra y del menú de Cuenta marcan un scroll pendiente al tocarse, y un efecto sobre `location.key` sube al inicio con `scrollToTop` cuando ya cargó la pantalla nueva (también al tocar la pestaña actual, que crea una entrada nueva). `scrollToTop` se exporta desde `src/lib/use-scroll-to-top.ts`.
- **Componentes del design system**: `Notification`, solo su tamaño en móvil.

## Seguridad

- Ninguna.

## Decisiones

- **Solo CSS** en el componente compartido: todas las notificaciones de la tienda y del panel cambian a la vez.
- **Hook compartido en `src/lib/`** y no uno por feature.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
