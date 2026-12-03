# Plan: HU-52 — Reclamos en el panel de administración

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Migración `V22__complaint_responses.sql`**: agrega a `complaints` las columnas `status` (`PENDIENTE` o `RESPONDIDA`, por defecto `PENDIENTE`, con `CHECK`), `response`, `responded_at` y `responded_by` (FK a `users`), con un `CHECK` que exige los tres cuando el estado es `RESPONDIDA`. Un índice por `(status, created_at DESC)`.
- **`Complaint`**: la entidad deja de ser de solo inserción únicamente para la respuesta: un método `respond(text, adminId)` que falla si ya está respondida; el resto de columnas sigue sin poder cambiarse.
- **`ComplaintDeadline`** (clase de utilidad en `reclamos`): `dueDate(createdAt)` suma 15 días hábiles (lunes a viernes, hora de Lima) y `businessDaysLeft(dueDate, today)` calcula los días que faltan, negativo si venció.
- **`admin/AdminComplaintController`** (`/api/admin/complaints`, bajo el interceptor de administrador existente):
  - `GET /` con `page`, `status` (por defecto `PENDIENTE`), `type` y `q`; responde `PageResponse<AdminComplaintRow>` ordenada por fecha descendente.
  - `GET /{id}` con `AdminComplaintDetail` (toda la hoja, la respuesta si existe, fecha límite).
  - `POST /{id}/response` con `ComplaintResponseRequest` (`@NotBlank`, `@Size(max = 3000)`); 200 con el detalle, 409 si ya estaba respondida, 404 si no existe.
- **`admin/AdminComplaintService`**: consulta con `Specification` (como `AdminOrderService`) para estado, tipo y búsqueda (número, nombre, apellido, documento y correo, sin distinguir mayúsculas); en la respuesta usa bloqueo pesimista o un `UPDATE ... WHERE status = 'PENDIENTE'` para que la segunda respuesta simultánea falle con conflicto.
- **Correo**: `MailService.sendComplaintResponseEmail(ComplaintResponseMail)` con la plantilla de marca (título "Respuesta a tu reclamo/queja", número de hoja, texto de la respuesta con saltos de línea y escape). Se envía **antes** de marcar como respondida, en la misma transacción: si falla el SMTP, se lanza una excepción (`MailDeliveryException` → 502) y no se guarda la respuesta. Se agrega un método que lanza en vez de registrar, porque aquí el éxito del correo es parte del resultado.
- **`ApiExceptionHandler`**: conflicto 409 (`ComplaintAlreadyRespondedException`), 404 (`ComplaintNotFoundException`) y 502 para el correo fallido.

## Frontend

- **Sección "Reclamos"** en `admin-sections.ts`, ruta `/admin/reclamos` y página `admin-complaints-page.tsx` en `src/features/admin/`.
- **Componentes** en `features/admin/components/`: `complaint-table.tsx`, `complaint-filters.tsx` (estado, tipo, búsqueda), `complaint-detail-dialog.tsx` (hoja + formulario de respuesta o respuesta enviada) y `complaint-deadline.tsx` (texto "Vence en N días", resaltado y "Vencida").
- **API y hooks**: `admin-complaint-api.ts`, `use-admin-complaints.ts` y `use-respond-complaint.ts` (TanStack Query; invalida la lista y el detalle al responder).
- Formulario de respuesta con `react-hook-form` + `zod` (obligatoria, máximo 3000), botón deshabilitado mientras envía y error visible si el correo falla.
- Componentes del design system: `Card`, `Dialog`, `Button`, `Notification`; la tabla y los filtros siguen el patrón de Pedidos.

## Seguridad

- Todo bajo `/api/admin/**`, que ya exige rol Administrador (`AdminAccessInterceptor`); un Cliente recibe 403.
- Los datos personales de las hojas solo salen por estos endpoints; los textos del consumidor y de la respuesta se escapan en el correo y se muestran como texto en el panel.

## Decisiones

- **Enviar el correo antes de marcar Respondida**: si el correo fallara después de guardar, la hoja diría "Respondida" sin que el consumidor la haya recibido, que es peor que pedir reintentar.
- **Plazo sin feriados**: evita mantener una tabla de feriados; el error es conservador (avisa antes, no después).
- **Estado en la misma tabla** `complaints` en vez de una tabla de respuestas: hay una sola respuesta por hoja y sin historial.

## Impacto en docs/

- `docs/diagrama-de-base-de-datos.md` y su imagen: columnas `status`, `response`, `responded_at` y `responded_by` de `complaints` (`V22`).
- `specs/hu-51-libro-de-reclamaciones/spec.md`: la nota de que el panel es otra historia ya apunta a esta; no cambia.
- `docs/historias.md`, `docs/epicas.md` (ya registradas) y `docs/cronograma.md` cuando se programe.
