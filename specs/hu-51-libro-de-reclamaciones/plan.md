# Plan: HU-51 — Libro de Reclamaciones virtual

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Paquete nuevo `reclamos`** (feature propia, como `pedidos` o `perfil`): `Complaint`, `ComplaintRepository`, `ComplaintService`, `ComplaintController`, `ComplaintRequestLimiter`, `ComplaintProperties` y `dto/`. Se añade a la lista de paquetes de `AGENTS.md` y de `specs/ht-09-entorno/plan.md`.
- **Endpoint**: `POST /api/complaints`, público (no exige sesión). Si llega con sesión, la hoja guarda el `user_id`. Responde `201` con el número de hoja, su fecha y hora y los datos registrados; `400` con los errores por campo; `429` al superar el límite.
- **Request**: `type` (`RECLAMO` o `QUEJA`), `firstName`, `lastName`, `documentType`, `documentNumber`, `phone`, `email`, `isMinor` con `guardianName` y `guardianDocumentNumber` (obligatorios solo si es menor), `orderCode` (opcional), `goodDescription`, `claimedAmount` (opcional), `detail`, `request`, `declaration` (debe ser `true`), `submissionId` (UUID generado por el cliente) y `website` (campo trampa, debe llegar vacío). Validación con Bean Validation y máximos de largo.
- **Idempotencia**: `submission_id` único; reenviar el mismo `submissionId` devuelve la hoja ya registrada con el mismo `201` en vez de crear otra.
- **Campo trampa**: si `website` trae algo, responde `201` con datos ficticios sin guardar nada ni enviar correos.
- **Límite**: `ComplaintRequestLimiter` (Redis, mismo patrón que `PasswordResetRequestLimiter`), 5 solicitudes por hora por IP, configurable en `app.complaints.max-requests` y `request-window`. Responde con `TooManyAttemptsException`. Detrás de Traefik la IP real llega por `X-Forwarded-For`, así que se activa `server.forward-headers-strategy: native` para que `getRemoteAddr()` devuelva la IP del cliente y no la del proxy.
- **Número de hoja**: tabla `complaint_counters (year, last_number)` incrementada de forma atómica (`INSERT ... ON CONFLICT DO UPDATE ... RETURNING`) dentro de la misma transacción que el alta; el código es `HR-<año>-<número con 6 dígitos>`.
- **Correos** (`common/mail`): `MailService.sendComplaintCopyEmail` (al consumidor, asunto "Tu Hoja de Reclamación HR-… - Cevichería Salazar") y `sendComplaintNoticeEmail` (al negocio). Ambos usan la plantilla `layout` de HU-48 y una tabla de datos como la del correo de compra, con el texto del consumidor escapado y los datos del proveedor arriba. Se disparan desde un `ComplaintRegisteredListener` asíncrono y posterior al commit (patrón de `OrderConfirmationListener`), así un fallo de SMTP nunca revierte la hoja.
- **Configuración** (`application.yml`): `app.complaints.notify-email` (`APP_COMPLAINTS_EMAIL`), `max-requests`, `request-window` y `app.business` (`APP_BUSINESS_LEGAL_NAME`, `APP_BUSINESS_RUC`, `APP_BUSINESS_ADDRESS`) para los correos. Sin `notify-email` se registra una advertencia.
- **Base de datos**: migración `V21__complaints.sql` con `complaints` (`id`, `code` único, `submission_id` único, `user_id` nulo, `type`, datos del consumidor y del menor, `order_code`, `good_description`, `claimed_amount`, `detail`, `request`, `declared_at`, `created_at`) y `complaint_counters`. Sin borrado automático: se conservan al menos dos años.

## Frontend

- **Ruta** `/libro-de-reclamaciones` dentro de `Layout` (con encabezado y pie).
- **`src/features/reclamos/`**: `complaints-api.ts` (axios), `complaint-schema.ts` (zod; DNI de 8 dígitos, carné de extranjería y pasaporte alfanuméricos, correo, teléfono, máximos de largo), `complaint-page.tsx` (hoja con `react-hook-form`; prerrellena nombres, correo y teléfono con `useAuth`; contador de caracteres; marca de menor de edad que muestra los datos del tutor; `submissionId` generado al abrir la hoja; botón deshabilitado mientras se envía) y `components/complaint-receipt.tsx` (constancia con número, datos, plazo y botón "Imprimir").
- **Impresión**: `Header` y `Footer` llevan `print:hidden`, y la constancia tiene estilos de impresión para que salga solo la hoja.
- **Pie de página (HU-50)**: `footer.tsx` suma el enlace "Libro de Reclamaciones" (`Link` a la ruta). Se actualiza su test, que hoy comprueba que no hay enlaces.
- **Datos del proveedor** en la hoja: de `business-info.ts` (razón social, RUC y dirección), que pasan a ser obligatorios para publicar.
- **Componentes del design system**: `Input`, `Button`, `Card` y `Notification` (errores de envío).

## Seguridad

- Endpoint público: límite por IP, campo trampa, tamaños máximos y validación estricta; todo texto del consumidor se escapa en correos y pantallas.
- El estado de "pedido existe" no se revela: el código de pedido se guarda tal cual y no se valida contra la base de datos.
- Los datos personales de las hojas solo salen por correo; no hay endpoint de lectura (eso es HU-52).

## Decisiones

- **Paquete propio `reclamos`** en vez de `perfil` o `pedidos`: la hoja la puede presentar quien no tiene cuenta y no depende de un pedido.
- **Dos fuentes de los datos del proveedor** (constantes del frontend de HU-50 y variables de entorno del backend para los correos): evita un endpoint solo para leer constantes. Ambas deben llenarse antes de publicar.
- **`submissionId` en el cliente** para el doble envío, además de deshabilitar el botón: cubre también reintentos por fallas de red.
- **Correos después del commit y asíncronos**: la hoja es un registro legal y no puede depender del SMTP.

## Impacto en docs/

- `docs/diagrama-de-base-de-datos.md` y su imagen: tablas `complaints` y `complaint_counters`.
- `docs/guia-de-despliegue.md`, `docker-compose.prod.yml` y `backend/.env.example`: variables `APP_COMPLAINTS_EMAIL` y `APP_BUSINESS_*`; nota sobre `forward-headers-strategy`.
- `AGENTS.md` y `specs/ht-09-entorno/plan.md`: el paquete `reclamos`.
- `docs/historias.md` y `docs/epicas.md` (ya registradas).
