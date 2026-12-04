# Tareas: HU-59 — Mi cuenta en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Extraer el ícono de cada sección a `section-icon.tsx` — cubre: base para Mi cuenta — verificación: `tests/features/perfil/components/profile-nav.test.tsx` sigue pasando
- [x] Pantalla Mi cuenta con saludo, correo, secciones y "Cerrar sesión" (incluido el aviso de error) — cubre: contenido de Mi cuenta, abrir sección, cerrar sesión, error al cerrar — verificación: `tests/features/perfil/profile-layout.test.tsx`
- [x] Índice de `/perfil`: Mi cuenta en móvil, Mi información en escritorio y al agrandar la pantalla — cubre: escritorio sin cambios, caso borde de cambio de ancho — verificación: `tests/features/perfil/profile-layout.test.tsx`
- [x] Ocultar el menú lateral bajo `md` y agregar "Volver" a Mi cuenta en las secciones y la ruta inexistente, no en el detalle del pedido — cubre: secciones a todo el ancho, detalle del pedido — verificación: `tests/features/perfil/profile-layout.test.tsx`
- [x] "Cuenta" del cliente como pestaña hacia `/perfil`, marcada en todo el perfil; el administrador conserva el menú flotante — cubre: abrir Mi cuenta, pestaña marcada, caso borde del administrador — verificación: `tests/components/mobile-nav.test.tsx`
- [x] Revisar en un celular real (pestaña Cuenta, Mi cuenta, cada sección con "Volver", detalle de pedido, cerrar sesión, administrador) y en escritorio — cubre: todos los criterios — verificación: manual con `./scripts/dev.sh --lan`
