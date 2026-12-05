# Tareas: HU-63 — Datos del negocio editables desde el panel

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Migración `V23__business_settings.sql` con la fila inicial — cubre: "Sobre nosotros" inicial — verificación: `./mvnw test -Dtest='*IT'` (Flyway + Hibernate `validate`)
- [x] `BusinessSettingsService` con respaldo en las variables mientras no se haya guardado — cubre: primer arranque, una vez guardada las variables no aplican, espacios — verificación: `BusinessSettingsServiceTest`
- [x] `GET /api/business` público sin el correo — cubre: pie de página con datos nuevos — verificación: `AdminBusinessControllerIT` (guardar y leer la vista pública)
- [x] `GET`/`PUT /api/admin/business` con validaciones y rechazo a no administradores — cubre: formulario, guardar, obligatorios, RUC, correo, opcionales vacíos, no administrador — verificación: `AdminBusinessControllerIT`
- [x] Correos de la Hoja de Reclamación con los datos guardados — cubre: correos y aviso al correo nuevo — verificación: `ComplaintNotificationServiceTest`
- [x] Pie de página y constancia de la Hoja de Reclamación con `useBusinessInfo()`, sin `VITE_BUSINESS_*` — cubre: pie de página con datos nuevos, constancia, sin conexión — verificación: `tests/components/footer.test.tsx` y `tests/features/reclamos/complaint-page.test.tsx`
- [x] Sección "Datos del negocio" en el panel con su formulario — cubre: navegación, formulario, guardar, obligatorios, RUC, correo, opcionales — verificación: `tests/features/admin/admin-business-page.test.tsx`
- [x] Docs: base de datos, guía de despliegue, historias, épicas, cronograma, `.env.example` y `AGENTS.md` — cubre: — — verificación: revisión; la imagen `docs/images/database-diagram.png` queda pendiente
- [x] Revisar en el navegador: editar los datos, ver el pie de página y presentar una Hoja de Reclamación con el correo nuevo — cubre: todos los criterios — verificación: manual con `./scripts/dev.sh`
