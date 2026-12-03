# Spec: HU-58 — Notificaciones compactas y scroll al inicio al navegar en móvil

**Épica**: [E2. Catálogo de productos](../../docs/epicas.md#e2)
**Estado**: Hecha

## Objetivo

Que las notificaciones flotantes (por ejemplo "Agregamos … a tu carrito") no ocupen media pantalla en un celular, y que las pantallas a las que llego desde la barra inferior o desde el enlace del pie al Libro de Reclamaciones se abran desde arriba.

## Actor(es)

Visitante, Cliente y Administrador.

## Contexto (qué ya existe y qué falta)

- `Notification` sigue el design system: ícono de 40 px, título `title-sm`, relleno de 16 px y ancho máximo de 380 px. En un celular de 360 px ocupa casi todo el ancho y, con un nombre de plato largo, varias líneas.
- Su posición (`NOTICE_POSITION`) ya queda sobre la barra inferior en móvil (HU-53).
- El enlace al Libro de Reclamaciones está en el pie de página; como el router conserva el scroll, la hoja se abre desplazada hacia abajo. Los pasos del checkout ya suben al entrar (`useScrollToTop`, HU-57).

## Criterios de aceptación

- **Dado** un ancho menor a 768 px, **cuando** aparece una notificación, **entonces** su ícono mide 32 px, su título usa `text-label`, su relleno es de 12 px y la separación entre ícono y texto es menor.
- **Dado** la barra inferior, **cuando** toco Inicio, Carta, Carrito o una opción del menú de Cuenta (incluida la pestaña en la que ya estoy), **entonces** la pantalla sube suavemente al inicio.
- **Dado** un ancho menor a 768 px, **cuando** aparece una notificación, **entonces** queda centrada horizontalmente sobre la barra inferior, y lo que hay a sus lados se puede seguir tocando.
- **Dado** un ancho de 768 px o más, **cuando** aparece una notificación, **entonces** se ve como antes, abajo a la derecha (ícono de 40 px, título `title-sm`, relleno de 16 px).
- **Dado** que toco "Libro de Reclamaciones" en el pie de página, **cuando** se abre la hoja, **entonces** la página sube suavemente al inicio (sin animación si el sistema pide reducir el movimiento).
- **Dado** cualquier ancho, **cuando** aparece una notificación, **entonces** conserva su ícono, título, texto, acción y botón de cerrar de 32 px, y su capa por encima de todo.

## Casos borde

- Las notificaciones sin `onClose` (informativas que deben quedarse) cambian igual de tamaño.

## Fuera de alcance

- La duración, la posición y el comportamiento de cierre.
- Otros tipos de notificación del design system (información, advertencia, promoción).

## Decisiones de la clarificación

- **Desvío móvil del design system**: el README de `Notification` pide título `title-sm` y relleno `space-4`; bajo `md` se usan `text-label` y 12 px. En escritorio se mantiene la guía.

## Preguntas abiertas

Ninguna.
