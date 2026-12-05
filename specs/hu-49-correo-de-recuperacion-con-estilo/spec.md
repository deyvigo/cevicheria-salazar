# Spec: HU-49 — Correo de recuperación de contraseña con estilo

**Épica**: [E1. Autenticación y registro](../../docs/epicas.md#e1)
**Estado**: Hecha

## Objetivo

Que el correo de recuperación de contraseña se vea como el resto de los correos de la cevichería (marca, tipografía y colores del design system) en vez de texto plano, con un botón claro para crear la nueva contraseña.

## Actor(es)

Cliente.

## Contexto (qué ya existe y qué falta)

- HU-03 envía un correo con el enlace y las reglas de uso, pero como HTML sin formato: párrafos, un enlace suelto y una lista.
- HU-48 definió la plantilla de los correos del pedido (encabezado con la marca, saludo, título, contenido en tarjeta, colores del design system).

## Criterios de aceptación

- **Dado** que pido restablecer mi contraseña, **cuando** abro el correo, **entonces** veo el encabezado "Cevichería Salazar", mi saludo ("Hola María,") y el título "Restablece tu contraseña", con la misma plantilla que los correos del pedido, sin la línea de "Pedido".
- **Dado** el correo de recuperación, **cuando** lo leo, **entonces** veo un botón "Crear una nueva contraseña" que lleva al enlace de recuperación, y debajo el enlace en texto para copiarlo si el botón no funciona.
- **Dado** el correo de recuperación, **cuando** lo leo, **entonces** las reglas del enlace (vigencia, un solo uso, solo el más reciente, límite diario) aparecen en un recuadro y al final se indica que puedo ignorar el correo si no lo pedí; el contenido de las reglas es el de HU-03.
- **Dado** un nombre con caracteres especiales, **cuando** se genera el correo, **entonces** se escapa para no romper el HTML; el enlace también se escapa.
- **Dado** que el correo falla o no hay SMTP, **cuando** el servidor lo intenta, **entonces** el comportamiento es el de HU-03 (solo se registra el error).

## Casos borde

- El enlace es largo: se parte en varias líneas dentro de la tarjeta, sin desbordarla en pantallas pequeñas.
- El correo debe verse bien en clientes que ignoran CSS externo y fuentes web: usa tablas y estilos en línea, y tipografías de respaldo.
- Los correos ya enviados no cambian.

## Fuera de alcance

- Cambiar las reglas del enlace, su vigencia, el límite de solicitudes o el asunto del correo.
- Íconos en este correo.
- Cambiar la pantalla de recuperación de la web.

## Decisiones de la clarificación

- **Misma plantilla que los correos del pedido**: el saludo, el título y la tarjeta se comparten; el subtítulo con el código del pedido es opcional y aquí no se usa.
- **Botón con el color de acción del design system** (`naranja-300`, texto `ink`), el mismo del botón primario de la tienda.

## Preguntas abiertas

Ninguna.
