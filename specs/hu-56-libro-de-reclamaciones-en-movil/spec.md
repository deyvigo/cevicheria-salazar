# Spec: HU-56 — El Libro de Reclamaciones en móvil

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: Hecha

## Objetivo

Que la Hoja de Reclamación virtual (`/libro-de-reclamaciones`, HU-51) y su constancia se llenen y se lean cómodamente desde un celular.

## Actor(es)

Visitante y Cliente.

## Contexto (qué ya existe y qué falta)

- El formulario ya es de una columna, pero el botón "Enviar hoja" queda pequeño a la izquierda y el margen vertical es el de escritorio.
- La constancia muestra los datos en dos columnas (etiqueta de 9rem y valor): en un celular el valor queda en una columna muy angosta.
- La barra inferior y la escala tipográfica móvil ya existen (HU-53).

## Criterios de aceptación

- **Dado** un ancho menor a 768 px, **cuando** lleno la hoja, **entonces** el botón "Enviar hoja" ocupa todo el ancho y el margen vertical es menor.
- **Dado** un ancho menor a 768 px, **cuando** veo la constancia, **entonces** cada dato muestra su etiqueta arriba y el valor debajo, a todo el ancho, y el botón "Imprimir" ocupa todo el ancho.
- **Dado** un ancho de 768 px o más, o al imprimir la constancia, **cuando** la veo, **entonces** se mantiene el diseño de dos columnas de antes.

## Casos borde

- Un correo o una dirección larga en la constancia se corta por palabras sin desbordar (como hoy).

## Fuera de alcance

- Forzar 16 px en los campos para evitar el zoom de iOS al enfocarlos (afecta a todos los formularios; historia aparte).
- Cambios en los campos, las validaciones o el correo de la hoja.

## Decisiones de la clarificación

- **Solo presentación**: no cambia el marcado del formulario ni de la constancia.

## Preguntas abiertas

Ninguna.
