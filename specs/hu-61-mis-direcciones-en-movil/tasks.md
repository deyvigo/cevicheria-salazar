# Tareas: HU-61 — Mis direcciones en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] "Agregar dirección" a todo el ancho bajo 640 px, sobre la lista y en la lista vacía — cubre: botón con direcciones, botón sin direcciones, escritorio sin cambios, máximo de 10 — verificación: manual con capturas a 360 y 700 px; `tests/features/perfil/my-addresses-page.test.tsx` sigue pasando
- [x] Botones de editar y eliminar siempre arriba a la derecha en cada tarjeta — cubre: botones de la tarjeta, nombre largo — verificación: manual con capturas a 360 y 700 px (direcciones cortas, con referencia y largas); `tests/features/perfil/components/` y `my-addresses-page.test.tsx` siguen pasando
- [x] Revisar en el navegador en vista móvil y en escritorio (agregar, editar, eliminar y avisos) — cubre: todos los criterios — verificación: manual
