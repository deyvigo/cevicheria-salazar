# Spec: HU-62 — Mis pedidos y detalle del pedido en móvil

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: Hecha

## Objetivo

Que en un celular la lista de Mis pedidos muestre más pedidos por pantalla, con el progreso de cada uno a todo el ancho, que la paginación quepa en una sola fila y que el detalle de un pedido se lea sin textos encimados ni montos partidos.

## Actor(es)

Cliente (Mis pedidos y detalle del pedido). La paginación compartida también la ven el visitante en la carta y el administrador en el panel, y la tabla del pedido el cliente al confirmar su compra.

## Contexto (qué ya existe y qué falta)

- Desde HU-59 la sección ocupa todo el ancho en móvil, con "Volver" a Mi cuenta.
- Revisada a 360 × 740 px: cada tarjeta de pedido apila nombre y código, progreso, total y fecha y, si está pendiente, "Cancelar pedido". Mide entre 200 y 260 px de alto, así que caben unas dos por pantalla. El progreso conserva su ancho máximo de escritorio (176 px), pegado a la izquierda.
- La paginación muestra "Anterior", los números de página y "Siguiente"; a 360 px no cabe en una fila y "Siguiente" baja a otra línea. El mismo componente se usa en la carta y en el panel de administración.
- Desde 640 px las tarjetas usan tres columnas (nombre, progreso, total) y se ven bien.
- Detalle del pedido revisado a 360 × 740 px (entrega en camino, recojo pendiente con pago en efectivo, pedido rechazado):
  - Las etiquetas de los cinco pasos del progreso ("Recibido", "Confirmado", "Preparando"…) no caben bajo los puntos y se enciman.
  - En la tabla del pedido (compartida con la confirmación de compra) los montos se parten en dos líneas ("S/" arriba y "76.00" abajo).
  - "Cancelar pedido" tiene su ancho natural.
  - Los datos de entrega y pago, el resumen de totales, el código de entrega y el aviso de pedido rechazado ya se ven bien.

## Criterios de aceptación

- **Dado** un ancho menor a 640 px, **cuando** abro Mis pedidos, **entonces** cada tarjeta muestra en su primera fila el nombre del pedido a la izquierda y el total a la derecha, y debajo el código a la izquierda y la fecha a la derecha.
- **Dado** un ancho menor a 640 px, **cuando** abro Mis pedidos, **entonces** el progreso de entrega y su mensaje (o el aviso de pedido rechazado, cancelado o fallido) ocupan todo el ancho de la tarjeta, debajo del nombre y el total.
- **Dado** un ancho menor a 640 px y un pedido pendiente, **cuando** abro Mis pedidos, **entonces** "Cancelar pedido" aparece al final de la tarjeta y ocupa todo su ancho.
- **Dado** un ancho menor a 640 px y más de una página, **cuando** veo la paginación, **entonces** se muestra en una sola fila con una flecha para ir a la página anterior, el texto "Página N de M" y una flecha para ir a la siguiente; las flechas se anuncian como "Anterior" y "Siguiente".
- **Dado** un ancho menor a 640 px, **cuando** abro el detalle de un pedido, **entonces** el progreso muestra solo los puntos de cada paso, sin sus etiquetas, con el paso actual nombrado en el título de arriba; los lectores de pantalla siguen anunciando el nombre de cada paso.
- **Dado** cualquier ancho, **cuando** veo la tabla del pedido (en el detalle o al confirmar la compra), **entonces** cada monto se muestra en una sola línea ("S/ 76.00").
- **Dado** un ancho menor a 640 px y un pedido pendiente, **cuando** abro su detalle, **entonces** "Cancelar pedido" ocupa todo el ancho.
- **Dado** un ancho de 640 px o más, **cuando** abro el detalle de un pedido, **entonces** se ve como antes, con las etiquetas de cada paso bajo sus puntos.
- **Dado** un ancho de 640 px o más, **cuando** abro Mis pedidos, **entonces** las tarjetas y la paginación se ven como antes: tres columnas, con "Cancelar pedido" bajo el total, y "Anterior", los números de página y "Siguiente".
- **Dado** cualquier ancho, **cuando** toco una tarjeta, cancelo un pedido pendiente o cambio de página, **entonces** funciona igual que antes.

## Casos borde

- Un nombre de pedido largo se parte en hasta dos líneas junto al total, sin empujarlo fuera de la tarjeta.
- En la primera página la flecha de anterior está deshabilitada, y en la última la de siguiente, como hoy con el texto.
- La carta y las tablas del panel con paginación también muestran la versión compacta bajo 640 px.

## Fuera de alcance

- El enlace "Volver a mis pedidos" del detalle, que ya funciona en cualquier ancho.
- Saltar a una página concreta en móvil (solo anterior y siguiente).

## Decisiones de la clarificación

- **640 px (`sm`) como corte**, igual que en Mi información (HU-60) y Mis direcciones (HU-61).
- **Paginación compartida**: se cambia el componente común porque la carta y el panel tienen el mismo problema en móvil.
- **Detalle del pedido incluido en esta historia**, a pedido del usuario al revisar la lista.
- **Progreso sin etiquetas en móvil** en vez de una lista vertical de pasos: el título ya nombra el paso actual y el mensaje explica qué sigue.

## Preguntas abiertas

Ninguna.
