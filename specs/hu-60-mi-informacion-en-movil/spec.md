# Spec: HU-60 — Mi información en móvil

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: Hecha

## Objetivo

Que en un celular la sección Mi información muestre mis datos completos y legibles, sin que un correo largo se corte en cualquier parte, y que sus botones sean fáciles de tocar.

## Actor(es)

Cliente.

## Contexto (qué ya existe y qué falta)

- Desde HU-59 la sección ocupa todo el ancho en móvil, con "Volver" a Mi cuenta.
- Los datos personales (Nombres, Apellidos, Teléfono, Correo) se muestran en dos columnas, con las etiquetas en una columna fija de 128 px. A 360 px de ancho el valor queda en unos 130 px y un correo largo se parte en tres líneas, incluso a mitad de palabra.
- Los botones "Editar datos" y "Cambiar contraseña" (o "Crear contraseña") tienen su ancho natural.
- Los diálogos Editar datos y Cambiar contraseña ya caben a 360 × 740 px, con los campos a todo el ancho.

## Criterios de aceptación

- **Dado** un ancho menor a 640 px, **cuando** abro Mi información, **entonces** cada etiqueta de los datos personales aparece encima de su valor y el valor usa todo el ancho de la tarjeta.
- **Dado** un ancho menor a 640 px y un correo que cabe en el ancho de la tarjeta, **cuando** abro Mi información, **entonces** el correo se ve en una sola línea.
- **Dado** un ancho menor a 640 px, **cuando** abro Mi información, **entonces** "Editar datos" y "Cambiar contraseña" (o "Crear contraseña") ocupan todo el ancho de su tarjeta.
- **Dado** un ancho de 640 px o más, **cuando** abro Mi información, **entonces** se ve como antes: etiquetas y valores en dos columnas y botones con su ancho natural.
- **Dado** cualquier ancho, **cuando** abro Mi información, **entonces** los datos, los textos, los diálogos y los avisos funcionan igual que antes.

## Casos borde

- Un correo más largo que el ancho de la tarjeta se parte en varias líneas sin desbordar.
- Sin teléfono se sigue mostrando "No registrado".

## Fuera de alcance

- Los diálogos Editar datos y Cambiar contraseña (ya caben) y el alto máximo del diálogo compartido en Safari de iPhone, que se revisará con Mis direcciones.
- Las demás secciones del perfil.

## Decisiones de la clarificación

- **640 px (`sm`) como corte**: es donde la columna fija de etiquetas empieza a apretar el valor; entre 640 y 767 px las dos columnas tienen espacio de sobra.
- **Mismo tamaño de texto en la etiqueta**: apilada se distingue del valor por el color y el peso; no se cambia el tamaño por ancho, según la regla de la escala tipográfica.

## Preguntas abiertas

Ninguna.
