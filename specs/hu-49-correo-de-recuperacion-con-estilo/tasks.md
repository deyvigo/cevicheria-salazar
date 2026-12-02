# Tareas: HU-49 — Correo de recuperación de contraseña con estilo

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Hacer opcional el subtítulo de `layout` y usar la plantilla en `buildPasswordResetBody` con botón, enlace de respaldo, recuadro de reglas y cierre — cubre: plantilla de marca, botón, reglas, escape — verificación: `MailServiceTest` (marca, título, `href` escapado, sin línea de "Pedido", reglas y nombre escapado)
- [x] Registrar HU-49 en `docs/historias.md` y `docs/epicas.md` — cubre: coherencia de la documentación — verificación: revisión
- [x] Ver el correo en un cliente real (Gmail web y móvil) — cubre: todos los criterios visuales — verificación: manual
