# Tareas: HU-48 — Línea de estados en los correos del pedido

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Añadir `steps` y `currentStep` a `OrderStatusMail` y calcularlos en `OrderStatusNotificationService` — cubre: líneas de Recojo y Entrega, paso actual por estado — verificación: `OrderStatusNotificationServiceTest`
- [x] Generar el HTML con la línea de pasos en `MailService.buildOrderStatusBody` — cubre: pasos rellenos, pendientes y actual resaltado, plantilla única, escape — verificación: `MailServiceTest`
- [x] Generar los íconos PNG (`scripts/generate-mail-icons.py`) y mostrarlos en la línea como imágenes incrustadas — cubre: íconos por paso, actual destacado, visibles sin imágenes remotas — verificación: `MailServiceTest` (íconos empaquetados, `cid:` por estado, `Content-ID` en el mensaje enviado)
- [x] Añadir `OrderDetail`, mostrarlo en Entregado/Recogido y pasar el correo de confirmación ("Recibido") a la misma plantilla con la línea de pasos — cubre: correo de Recibido, detalle con delivery y descuento, avisos intermedios sin detalle — verificación: `MailServiceTest`, `OrderStatusNotificationServiceTest`, `OrderConfirmationServiceTest`, `CashOnDeliveryOrderIT`, `MercadoPagoWebhookControllerIT`
- [x] Renombrar el primer hito de "Mis pedidos" a "Recibido" — cubre: etiqueta en "Mis pedidos" — verificación: `delivery-progress.test.tsx`
- [x] Actualizar la spec de HU-26 y registrar HU-48 en `docs/historias.md` y `docs/epicas.md` — cubre: coherencia de la documentación — verificación: revisión
- [ ] Ver el correo en un cliente real (Gmail y móvil) y en "Mis pedidos" en el navegador — cubre: todos los criterios visuales — verificación: manual
