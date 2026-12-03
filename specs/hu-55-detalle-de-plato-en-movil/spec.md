# Spec: HU-55 — El detalle de plato en móvil

**Épica**: [E2. Catálogo de productos](../../docs/epicas.md#e2)
**Estado**: En implementación

## Objetivo

Que el detalle de un plato (`/products/:id`) se lea y se compre cómodamente desde un celular: foto, datos y compra en una sola columna, y las reseñas sin desbordes.

## Actor(es)

Visitante y Cliente.

## Contexto (qué ya existe y qué falta)

- El detalle es una cuadrícula fija de dos columnas (galería 3/5 y datos 2/5): en un celular la galería y el texto quedan muy angostos.
- Las miniaturas de la galería y los filtros de reseñas (Todas, Positivas, Neutras, Negativas) se envuelven en varias líneas si no caben.
- La barra inferior, la escala tipográfica móvil (HU-53) y la carta en móvil (HU-54) ya existen.

## Criterios de aceptación

- **Dado** un ancho menor a 768 px, **cuando** abro un plato, **entonces** veo en una sola columna: "Volver", la foto a todo el ancho con sus miniaturas, la categoría y la disponibilidad, el nombre, la calificación, el precio, la descripción y los controles de compra (cantidad, "Agregar al carrito" y "Comprar").
- **Dado** un ancho de 768 px o más, **cuando** abro un plato, **entonces** se mantienen las dos columnas, con la compra alineada abajo con las miniaturas.
- **Dado** un plato con más miniaturas de las que caben, **cuando** las veo en el celular, **entonces** van en una fila con desplazamiento lateral, sin envolverse.
- **Dado** las reseñas en un celular, **cuando** veo los filtros, **entonces** van en una sola fila que se desplaza de lado si no cabe; desde 768 px se envuelven como antes.
- **Dado** la carga del plato en un celular, **cuando** se muestran los esqueletos, **entonces** van en una sola columna.

## Casos borde

- Un plato con una sola foto no muestra fila de miniaturas, pero conserva su espacio (como hoy) para que la compra no salte durante la transición.
- Los diálogos de reseña (escribir, editar, eliminar) ya se adaptan al ancho y no cambian.

## Fuera de alcance

- Una barra de compra fija en la parte inferior (la barra de navegación ya ocupa ese lugar).
- Deslizar la foto principal con el dedo para cambiar de imagen.
- Cambios en el carrito, el checkout y el resto de pantallas (historias aparte).

## Decisiones de la clarificación

- **Una columna en el flujo normal** y no una barra de compra fija: evita apilar dos barras abajo.
- **Filtros de reseñas en fila desplazable**, igual que los chips de categorías de HU-54.

## Preguntas abiertas

Ninguna.
