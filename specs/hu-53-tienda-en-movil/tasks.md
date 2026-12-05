# Tareas: HU-53 — Navegación y página de inicio en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Extraer `useSignOut` y usarlo en el encabezado — cubre: aviso si falla el cierre de sesión — verificación: `tests/components/header.test.tsx`
- [x] Crear `MobileNav` con sus íconos, el menú de Cuenta y el contador del carrito — cubre: barra inferior, contador, ingresar y volver, menú de cuenta — verificación: `tests/components/mobile-nav.test.tsx`
- [x] Compactar el encabezado bajo `md`, montar la barra en `Layout` y subir `NOTICE_POSITION` — cubre: encabezado móvil, contenido no tapado, notificaciones sobre la barra — verificación: `tests/components/layout.test.tsx`, `tests/features/checkout/payment-step-page.test.tsx`
- [x] Añadir la escala tipográfica compacta bajo `md` en `tokens.css` y anotarla en `AGENTS.md` — cubre: escala compacta — verificación: `pnpm lint` y `pnpm build`
- [x] Convertir los favoritos en carrusel bajo `lg` — cubre: carrusel y bento de escritorio — verificación: `tests/features/home`
- [x] Revisar en un celular real (barra, menú de Cuenta, carrusel, tamaños de letra, área segura de iPhone) — cubre: todos los criterios visuales — verificación: manual con `./scripts/dev.sh --lan`
