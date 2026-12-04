# Spec: HU-61 — Mis direcciones en móvil

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: Hecha

## Objetivo

Que en un celular el botón para agregar una dirección en Mis direcciones sea fácil de tocar y se vea igual que los botones de Mi información, y que todas las tarjetas de dirección tengan sus botones en el mismo lugar.

## Actor(es)

Cliente.

## Contexto (qué ya existe y qué falta)

- Desde HU-59 la sección ocupa todo el ancho en móvil, con "Volver" a Mi cuenta, y desde HU-60 los botones de Mi información ocupan todo el ancho bajo 640 px.
- Revisada a 360 × 740 px: el diálogo con el mapa se desplaza hasta Cancelar y Guardar y el diálogo de eliminar cabe completo.
- Los botones de editar y eliminar de cada tarjeta van a la derecha del texto, pero bajan a otra fila cuando el texto no les deja espacio. En un celular unas tarjetas los muestran a la derecha y otras debajo, según el largo de la dirección o la referencia.
- "Agregar dirección", tanto sobre la lista como en la lista vacía, tiene su ancho natural.

## Criterios de aceptación

- **Dado** un ancho menor a 640 px y al menos una dirección guardada, **cuando** abro Mis direcciones, **entonces** "Agregar dirección" aparece debajo del título y ocupa todo el ancho.
- **Dado** un ancho menor a 640 px y ninguna dirección guardada, **cuando** abro Mis direcciones, **entonces** "Agregar dirección" aparece debajo de "Aún no tienes direcciones guardadas" y ocupa todo el ancho.
- **Dado** cualquier ancho, **cuando** veo mis direcciones, **entonces** los botones de editar y eliminar de cada tarjeta están siempre arriba a la derecha y el nombre, la dirección y la referencia ocupan el resto del ancho, partiéndose en varias líneas si no caben.
- **Dado** un ancho de 640 px o más, **cuando** abro Mis direcciones, **entonces** se ve como antes: el botón con su ancho natural, a la derecha del título cuando hay direcciones.
- **Dado** cualquier ancho, **cuando** uso Mis direcciones, **entonces** agregar, editar y eliminar direcciones, el máximo de 10 y los avisos funcionan igual que antes.

## Casos borde

- Con 10 direcciones el botón sigue deshabilitado, también a todo el ancho.
- Un nombre de dirección largo se parte en varias líneas junto a los botones, sin empujarlos fuera de la tarjeta.

## Fuera de alcance

- Los diálogos de agregar, editar y eliminar, que ya se ven bien.
- Cambios propios de Safari de iPhone, que no se pueden probar por ahora: el alto máximo del diálogo compartido (`90vh` frente a `90dvh`) y el zoom automático al tocar campos con texto menor a 16 px.
- Las demás secciones del perfil.

## Decisiones de la clarificación

- **640 px (`sm`) como corte**, igual que en Mi información (HU-60).
- **Botones de la tarjeta siempre arriba a la derecha** en vez de bajarlos a otra fila en móvil: así todas las tarjetas se ven iguales y coincide con escritorio. Surgió al revisar la historia en el navegador.
- **Lo de iPhone se deja para después**, porque hoy no hay cómo probarlo en un iPhone.

## Preguntas abiertas

Ninguna.
