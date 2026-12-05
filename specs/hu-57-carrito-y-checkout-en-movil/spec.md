# Spec: HU-57 — El carrito y el checkout en móvil

**Épica**: [E4. Checkout y pagos](../../docs/epicas.md#e4)
**Estado**: Hecha

## Objetivo

Que el carrito (`/cart`) y los pasos del checkout (`/checkout/direcciones`, `/checkout/pago`, `/checkout/resultado`) se usen cómodamente desde un celular, sin columnas apretadas ni controles que se pisen.

## Actor(es)

Visitante y Cliente.

## Contexto (qué ya existe y qué falta)

- El carrito, Entrega y Pago ya pasan a una columna bajo `md`, pero el resumen lateral conserva su borde izquierdo, su margen y su posición fija, pensados para la columna derecha.
- Cada plato del carrito pone en una sola fila la foto, el nombre, el precio, el selector de cantidad y el botón de eliminar: en un celular el nombre queda muy angosto.
- La barra de pasos muestra número, título y descripción de cada paso: en un celular las descripciones ocupan varias líneas.
- La tabla del detalle del pedido (resultado) tiene cuatro columnas (plato, cantidad, precio y subtotal) y obliga a desplazarse de lado.
- La barra inferior y la escala tipográfica móvil ya existen (HU-53).

## Criterios de aceptación

- **Dado** un ancho menor a 768 px, **cuando** veo el carrito, Entrega o Pago, **entonces** el resumen del pedido va debajo del contenido, separado por una línea arriba, sin borde lateral y sin quedar fijo al hacer scroll.
- **Dado** un ancho menor a 768 px, **cuando** veo un plato del carrito, **entonces** la foto, cuadrada, ocupa todo el alto de la tarjeta a la izquierda; a su derecha van el nombre y el precio y, debajo, el selector de cantidad y el botón de eliminar, más pequeños y alineados a la derecha.
- **Dado** un ancho menor a 768 px, **cuando** veo la barra de pasos, **entonces** cada paso muestra su número en un círculo más pequeño y su título en letra pequeña, sin la descripción y con menos relleno.
- **Dado** un ancho menor a 640 px, **cuando** veo el detalle del pedido en el resultado, **entonces** la tabla muestra plato, cantidad y subtotal, sin la columna de precio unitario.
- **Dado** que avanzo de paso (del carrito a Entrega, de Entrega a Pago o de Pago al resultado), **cuando** se abre el siguiente, **entonces** la página empieza desde arriba, aunque el botón para continuar estuviera al final.
- **Dado** un ancho de 768 px o más, **cuando** veo estas pantallas, **entonces** se mantiene el diseño de antes (resumen fijo a la derecha, plato en una fila, pasos con descripción).

## Casos borde

- Un plato agotado en el carrito sigue mostrando su aviso bajo el nombre.
- Las notificaciones flotantes siguen por encima de la barra inferior (`NOTICE_POSITION`).

## Fuera de alcance

- Forzar 16 px en los campos (cupón, efectivo, contacto) para evitar el zoom de iOS (historia aparte).
- Una barra de pago fija en la parte inferior.
- Cambios en el flujo, los cálculos o los mensajes del checkout.

## Decisiones de la clarificación

- **Resumen en el flujo, debajo del contenido**: con la barra de navegación abajo, una segunda barra fija con el total y el botón quitaría demasiado espacio.
- **Títulos de una palabra** en todos los tamaños: "Carrito de compras" pasa a "Carrito" e "Inicio de sesión" a "Ingreso", para que los cinco pasos quepan en una línea en un celular; en escritorio la descripción ya explica cada paso.
- **Solo presentación**: sin cambios de lógica.

## Preguntas abiertas

Ninguna.
