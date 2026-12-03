# Tareas: HU-51 — Libro de Reclamaciones virtual

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

## Verificación normativa

- [x] Comparar los campos, el plazo (15 días hábiles) y la conservación (dos años) de la hoja con el texto vigente de la normativa (DS 011-2011-PCM, DS 101-2022-PCM, Ley 31435 y Ley 32495), en particular si el domicilio es obligatorio, y ajustar spec y plan si algo difiere — cubre: Hoja de Reclamación — verificación: confirmado por el negocio: el domicilio no es obligatorio

## Backend

- [x] Migración `V21__complaints.sql` y `Complaint`, `ComplaintRepository` y el contador por año — cubre: registro, número correlativo, conservación — verificación: `ComplaintControllerIT` (números `HR-2026-000001`, `000002`; el contador no salta ni se repite con envíos seguidos)
- [x] `ComplaintService` y `POST /api/complaints` con validación, menor de edad, idempotencia por `submissionId` y campo trampa — cubre: Hoja de Reclamación, Envío y constancia, casos borde — verificación: `ComplaintControllerIT` (campos obligatorios, tutor solo si es menor, mismo `submissionId` no duplica, campo trampa no guarda, sesión guarda `user_id`, pedido inexistente no falla)
- [x] `ComplaintRequestLimiter`, su configuración y `forward-headers-strategy: native` — cubre: límite de envíos — verificación: `ComplaintRequestLimiterIT` (a la sexta hoja de la misma IP responde 429) y una prueba con `X-Forwarded-For`
- [x] Correos al consumidor y al negocio con `ComplaintRegisteredListener` y las variables `APP_COMPLAINTS_EMAIL` y `APP_BUSINESS_*` — cubre: copia por correo, aviso al negocio, fallos de correo — verificación: `MailServiceTest` (contenido y escape del texto del consumidor), `ComplaintNotificationServiceTest` (un fallo de SMTP no revierte la hoja; sin `notify-email` solo se registra una advertencia)

## Frontend

- [x] `complaints-api.ts`, `complaint-schema.ts` y `complaint-page.tsx` con la hoja, prerrelleno con sesión, menor de edad y errores por campo — cubre: acceso sin sesión, Hoja de Reclamación, validación, doble envío — verificación: `tests/features/reclamos/` (campos obligatorios, formatos de documento, tutor, prerrelleno, botón deshabilitado al enviar)
- [x] `complaint-receipt.tsx` con la constancia imprimible y `print:hidden` en `Header` y `Footer` — cubre: constancia, impresión — verificación: `tests/features/reclamos/` y revisión de la impresión en el navegador
- [x] Ruta `/libro-de-reclamaciones` y enlace "Libro de Reclamaciones" en `footer.tsx`, con su test actualizado — cubre: acceso desde el pie — verificación: `tests/components/footer.test.tsx` y `tests/components/layout.test.tsx`

## Cierre

- [x] Actualizar `docs/diagrama-de-base-de-datos.md` y su imagen, `docs/guia-de-despliegue.md`, `docker-compose.prod.yml`, `backend/.env.example`, `AGENTS.md` y `specs/ht-09-entorno/plan.md` — cubre: coherencia de la documentación — verificación: revisión
- [x] Cargar en producción la razón social, el RUC y la dirección del negocio (frontend y backend) y `APP_COMPLAINTS_EMAIL` — cubre: datos del proveedor, aviso al negocio — verificación: manual
- [x] Revisar en el navegador y en Gmail la hoja, la constancia, la impresión y los dos correos — cubre: todos los criterios visuales — verificación: manual
