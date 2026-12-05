# Tareas: HU-52 — Reclamos en el panel de administración

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

## Backend

- [x] Migración `V22__complaint_responses.sql` y `Complaint.respond` — cubre: estado, respuesta guardada, hoja respondida no cambia — verificación: `AdminComplaintControllerIT` (columnas, `CHECK`, segunda respuesta rechazada)
- [x] `ComplaintDeadline` (15 días hábiles y días restantes) — cubre: fecha límite, hojas antiguas, fines de semana — verificación: `ComplaintDeadlineTest` (viernes, sábado, domingo, cruce de año, hoy y vencida)
- [x] `GET /api/admin/complaints` y `GET /api/admin/complaints/{id}` con filtros, búsqueda y paginación — cubre: tabla, filtros, lista vacía, detalle completo — verificación: `AdminComplaintControllerIT` (estado por defecto Pendiente, tipo, búsqueda por número, nombre, documento y correo, páginas)
- [x] `POST /api/admin/complaints/{id}/response` y `MailService.sendComplaintResponseEmail` — cubre: respuesta por correo, validación, doble envío, correo fallido, escape — verificación: `AdminComplaintControllerIT` (queda Respondida con administrador y fecha, 400 vacía o larga, 409 la segunda, 502 y sigue Pendiente si falla el correo, 404), `MailServiceTest` (contenido y escape)
- [x] Acceso solo para administradores — cubre: acceso y seguridad — verificación: `AdminComplaintControllerIT` (401 sin sesión, 403 con rol Cliente en los tres endpoints)

## Frontend

- [x] Sección "Reclamos": ruta, `admin-complaints-page.tsx`, tabla, filtros y `complaint-deadline.tsx` — cubre: tabla, filtros, vencimiento, lista vacía — verificación: `tests/features/admin/` (columnas, filtro por defecto, "Vence en N días", resaltado, "Vencida", vacío)
- [x] `complaint-detail-dialog.tsx` con la hoja, el formulario de respuesta y la respuesta enviada — cubre: detalle, respuesta, validación, doble envío, error de correo, hoja respondida de solo lectura — verificación: `tests/features/admin/`
- [x] `admin-sections.ts` y el test de navegación del panel — cubre: la sección aparece para el administrador — verificación: test existente de `admin-nav`

## Cierre

- [x] Actualizar `docs/diagrama-de-base-de-datos.md` y su imagen (solo el `.md`; la imagen queda por regenerar) — cubre: coherencia de la documentación — verificación: revisión
- [x] Revisar en el navegador la tabla, los filtros, el detalle, una respuesta real por Gmail y la vista en celular — cubre: criterios visuales — verificación: manual
