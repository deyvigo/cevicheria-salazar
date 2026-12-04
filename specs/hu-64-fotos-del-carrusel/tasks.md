# Tareas: HU-64 — Fotos del carrusel de inicio administrables desde el panel

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Migración `V24__hero_slides.sql` — cubre: — — verificación: `./mvnw test -Dtest='*IT'` (Flyway + Hibernate `validate`)
- [x] Fotos de ejemplo en `seed-images/hero/`, sincronizadas por `seed-images` y registradas por `R__sample_hero_slides.sql` — cubre: desarrollo y servidor de prueba con las fotos actuales — verificación: `./scripts/dev.sh`
- [x] `GET /api/hero-slides` y `GET`/`PUT /api/admin/hero-slides` con validaciones, limpieza de Garage y rechazo a no administradores — cubre: guardar, quitar, ordenar, de 1 a 8 fotos, guardar que falla, no administrador — verificación: `AdminHeroSlideControllerIT`
- [x] Hero de inicio con las fotos de la API — cubre: el visitante ve las fotos nuevas, una sola foto, API caída — verificación: `tests/features/home/home-page.test.tsx`
- [x] Sección "Carrusel de inicio" en el panel — cubre: navegación, producción sin fotos, ver, agregar, foto ilegible, arrastrar, teclado, quitar, máximo 8, guardar, descartar — verificación: `tests/features/admin/admin-hero-page.test.tsx`
- [x] Docs: base de datos, README de inicio, guía de despliegue, `AGENTS.md` — cubre: — — verificación: revisión; la imagen `docs/images/database-diagram.png` queda pendiente
- [x] Revisar en el navegador: agregar, quitar y ordenar arrastrando, guardar y ver el carrusel en `/` — cubre: todos los criterios — verificación: manual con `./scripts/dev.sh`
