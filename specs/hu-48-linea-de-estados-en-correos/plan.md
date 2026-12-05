# Plan: HU-48 — Línea de estados en los correos del pedido

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Endpoints**: ninguno.
- **Capas**: Servicios. `OrderStatusNotificationService` calcula la lista de pasos según el tipo de pedido y el índice del paso actual según el estado, y los entrega en `OrderStatusMail` (`steps`, `currentStep`). `MailService.buildOrderStatusBody` genera el HTML con esa información.
- **Detalle del pedido**: record `OrderDetail` en `common.mail` (platos, subtotal, descuento con su etiqueta, delivery y total, ya formateados), compartido por `OrderStatusMail` (nulo salvo en Entregado/Recogido) y `OrderConfirmationMail`. `OrderMailSupport` (paquete `pedidos`) arma el detalle y la línea de pasos para ambos servicios. `OrderStatusNotificationService` carga el pedido con sus platos (`findByIdWithItems`).
- **Correo de "Recibido"**: `OrderConfirmationService` ahora entrega a `MailService` los pasos con el paso 0 como actual y el correo usa la misma plantilla (`layout`) que los avisos de estado. Se quitó el campo `deliveryStatus` del correo: con la línea de pasos mostraba "Pendiente de confirmación", el mismo término que se evita en esta historia.
- **Base de datos**: sin cambios.
- **Íconos**: 18 PNG de 96 px (6 íconos × 3 estados: alcanzado, actual, pendiente) en `backend/src/main/resources/mail/icons/`, generados con `scripts/generate-mail-icons.py` (macOS, usa `qlmanage` y Pillow). Cada paso de `OrderStatusMail` lleva su `icon`, y `MailService` los adjunta como imágenes incrustadas (`cid:`) en un correo multipart.

## Frontend

- **Pantallas**: "Mis pedidos" (lista y detalle). Solo cambia la etiqueta del primer hito en `features/perfil/delivery-status.ts`.
- **Componentes del design system**: ninguno; el correo usa los colores de `design-system/tokens.json` (celeste-100, celeste-800, naranja-500, naranja-700, border, ink) copiados a estilos en línea.

## Seguridad

- Todo texto variable (nombre, mensaje, código y etiquetas de pasos) se escapa antes de entrar al HTML.

## Decisiones

- **Barra segmentada con tablas**: tres filas de celdas: el ícono, la barra de color y la etiqueta. Es lo que sobrevive en Gmail y Outlook, que ignoran gran parte del CSS moderno.
- **Imágenes incrustadas (CID) en vez de URL**: no dependen de una URL pública ni del dominio del frontend (en desarrollo sería `localhost`) y no las bloquea la opción "mostrar imágenes" de Gmail y Outlook. Cuestan unos 18 KB por correo.
- **Fuentes**: Fredoka y Nunito con Arial de respaldo, porque los clientes de correo no cargan fuentes externas de forma fiable.
- **`OrderStatusMail` sigue sin conocer pedidos**: recibe los pasos ya redactados, como el resto de los correos de `common/mail`.
- Los pasos se duplican entre backend (correo) y frontend (barra); es una lista de cinco etiquetas y no justifica un endpoint.

## Impacto en docs/

- `docs/historias.md` y `docs/epicas.md` (nueva historia).
- `specs/hu-26-estado-del-pedido/spec.md`: el hito "Pendiente" pasa a llamarse "Recibido".
