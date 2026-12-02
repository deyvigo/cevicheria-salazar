# Spec: HU-48 — Línea de estados en los correos del pedido

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: En implementación

## Objetivo

Que cada correo de cambio de estado del pedido muestre al cliente en qué punto va dentro de todo el recorrido (una línea de pasos con lo avanzado y lo que falta), con un diseño propio y el mismo para todos los avisos, y que el primer paso se llame "Recibido" tanto en el correo como en "Mis pedidos".

## Actor(es)

Cliente.

## Contexto (qué ya existe y qué falta)

- HU-26 envía un correo en los hitos `CONFIRMADO`, `EN_PREPARACION`, `LISTO_PARA_RECOGER` (Recojo), `EN_CAMINO` (Entrega) y `ENTREGADO`, pero solo con un saludo, una frase y el código del pedido, sin formato.
- "Mis pedidos" ya muestra una barra con los hitos del pedido según su tipo; su primer paso se llama "Pendiente", un término del restaurante que al cliente le dice poco y puede confundirlo.
- El correo de confirmación de compra (HU-21) es el aviso del paso "Recibido": trae los platos, los importes y los datos de la compra, pero con un diseño propio y sin la línea de pasos.

## Criterios de aceptación

- **Dado** que se compra un pedido, **cuando** el cliente recibe el correo de confirmación (paso "Recibido"), **entonces** ve el mismo diseño que los demás avisos, con el paso Recibido como actual, el título "Hemos recibido tu pedido, esperando confirmación" y, debajo de la línea, sus datos de compra (código de entrega con su indicación, nombre, estado del pago, cómo lo recibirá, cómo paga y las fechas de compra y de pago) y el detalle del pedido.
- **Dado** el correo de "Recibido" o el de "Recogido" o "Entregado", **cuando** el cliente lo abre, **entonces** ve la lista "Detalle del pedido" con cada plato (nombre, cantidad e importe), el subtotal, el delivery (o "Recojo en tienda, sin costo"), el descuento con su código solo si el pedido usó un cupón, y el total.
- **Dado** los avisos de Confirmado, Preparando, Listo para recoger y En camino, **cuando** se envían, **entonces** no incluyen el detalle del pedido.

- **Dado** un pedido de Recojo, **cuando** recibe un correo de estado, **entonces** el correo muestra la línea Recibido, Confirmado, Preparando, Listo para recoger y Recogido.
- **Dado** un pedido de Entrega, **cuando** recibe un correo de estado, **entonces** el correo muestra la línea Recibido, Confirmado, Preparando, En camino y Entregado.
- **Dado** un correo de estado, **cuando** el cliente lo abre, **entonces** los pasos ya alcanzados y el actual aparecen rellenos, los pendientes en gris y la etiqueta del paso actual resaltada.
- **Dado** un correo de estado, **cuando** el cliente lo abre, **entonces** cada paso lleva un ícono (Recibido, Confirmado, Preparando, Listo para recoger o En camino, y Recogido o Entregado); el del paso actual es más grande y de color pleno, los ya alcanzados van suaves y los pendientes en gris.
- **Dado** un cliente de correo que no muestra imágenes remotas (Gmail, Outlook), **cuando** abre el correo, **entonces** los íconos se ven igual, porque viajan dentro del propio correo.
- **Dado** el aviso de `CONFIRMADO`, `EN_PREPARACION`, `LISTO_PARA_RECOGER` o `EN_CAMINO`, y `ENTREGADO`, **cuando** se envía, **entonces** el paso actual es el 2.º, 3.º, 4.º y 5.º respectivamente, sin cambiar el mensaje de cada estado definido en HU-26.
- **Dado** cualquier correo de estado, **cuando** se muestra, **entonces** comparte el mismo diseño (encabezado "Salazar", saludo, mensaje del estado como título, código del pedido y la línea de pasos); solo cambian el mensaje y el paso actual.
- **Dado** un pedido, **cuando** el cliente lo mira en "Mis pedidos" (lista o detalle) o en la pantalla de resultado del checkout, **entonces** el primer paso de la barra se llama "Recibido" en vez de "Pendiente".
- **Dado** que el correo falla, **cuando** el servidor lo intenta, **entonces** la transición no se revierte; el error solo se registra (sin cambios respecto a HU-26).

## Casos borde

- `LISTO_PARA_ENVIO` no envía correo; si se llegara a mostrar, cuenta como "Preparando", igual que en "Mis pedidos".
- Los estados negativos (`RECHAZADO`, `CANCELADO`, `FALLIDO`) no envían correo ni tienen paso en la línea.
- Los nombres con caracteres especiales se escapan para no romper el HTML.
- El correo debe verse bien en clientes que ignoran CSS externo y fuentes web: usa tablas y estilos en línea, y tipografías de respaldo.
- Los íconos son imágenes PNG (los clientes de correo no muestran SVG). Si un cliente no las muestra, quedan las barras y las etiquetas, que bastan para entender el avance.
- Los correos ya enviados no cambian.

## Fuera de alcance

- Rediseñar el correo de recuperación de contraseña.
- Cambiar qué estados notifican o el texto del mensaje de cada estado.
- Incluir el código de entrega en los avisos de estado (solo va en el correo de "Recibido"), o un enlace a "Mis pedidos".
- Mostrar el estado de la entrega como texto en el correo de "Recibido" (lo dice la línea de pasos; "Pendiente de confirmación" se quita).
- Renombrar "Pendiente" en el panel de administración.

## Decisiones de la clarificación

- **"Recibido" en vez de "Pendiente"**: para el cliente "Pendiente" no dice qué pasó y puede parecer que falta algo de su parte; "Recibido" confirma que el pedido llegó. Solo cambia la etiqueta, no el estado interno `PENDIENTE`.
- **Una sola plantilla**: la línea se calcula a partir del tipo de pedido y el estado alcanzado, así cada correo solo hace avanzar el paso.
- **Mismo nombre en la web**: "Mis pedidos" también usa "Recibido", para que correo y pantalla digan lo mismo.

## Preguntas abiertas

Ninguna.
