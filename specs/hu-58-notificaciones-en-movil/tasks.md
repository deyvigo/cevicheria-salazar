# Tareas: HU-58 — Notificaciones compactas y scroll al inicio al navegar en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Ícono, título, relleno y separación compactos bajo `md` en `Notification` — cubre: tamaño en móvil, escritorio sin cambios — verificación: manual (solo CSS; `tests/components/notification.test.tsx` sigue pasando)
- [x] Mover `useScrollToTop` a `src/lib/` y usarlo en el Libro de Reclamaciones — cubre: hoja desde arriba — verificación: `tests/lib/use-scroll-to-top.test.tsx` y manual
- [x] Subir al inicio al tocar las pestañas de la barra inferior y las opciones de Cuenta — cubre: pestañas — verificación: `tests/components/mobile-nav.test.tsx`
- [x] Revisar en un celular real (aviso del carrito, error de cierre de sesión, aviso con acción; enlace del pie al Libro de Reclamaciones; pestañas de la barra inferior) — cubre: todos los criterios — verificación: manual con `./scripts/dev.sh --lan`
