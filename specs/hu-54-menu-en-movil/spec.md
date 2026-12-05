# Spec: HU-54 — La carta en móvil

**Épica**: [E2. Catálogo de productos](../../docs/epicas.md#e2)
**Estado**: Hecha

## Objetivo

Que la carta (`/menu` y `/menu/:categoria`) se use cómodamente desde un celular: categorías en una fila de chips, un orden compacto y una grilla de platos de dos columnas.

## Actor(es)

Visitante y Cliente.

## Contexto (qué ya existe y qué falta)

- Las categorías están en una barra lateral de 224 px fijos y la grilla de platos es de 3 columnas: en un celular casi no queda ancho para los platos.
- El orden es un `select` precedido por la etiqueta "Ordenar por", junto al texto "Mostrando 1-18 de 40 elementos".
- La barra inferior, el encabezado compacto y la escala tipográfica móvil ya existen (HU-53).

## Criterios de aceptación

- **Dado** un ancho menor a 768 px, **cuando** abro la carta, **entonces** las categorías aparecen como chips en una fila bajo el encabezado, con "Todos" primero, y la fila se desplaza con el dedo.
- **Dado** esa fila, **cuando** hay más chips de los que caben, **entonces** el siguiente se asoma por el borde.
- **Dado** que elijo una categoría, **cuando** carga, **entonces** su chip queda marcado (`aria-current`) y centrado en la fila; la búsqueda (`q`) se conserva como hoy.
- **Dado** que hago scroll por la lista, **cuando** subo o bajo, **entonces** la fila de chips queda fija arriba para cambiar de categoría sin volver al inicio.
- **Dado** un ancho de 768 px o más, **cuando** abro la carta, **entonces** las categorías siguen en la barra lateral de antes.
- **Dado** un ancho menor a 768 px, **cuando** veo la lista, **entonces** el conteo se lee "1-18 de 40" y a su derecha está el selector de orden, sin la etiqueta visible "Ordenar por" (sigue disponible para lectores de pantalla) y con menor altura.
- **Dado** el selector de orden en un celular, **cuando** lo toco, **entonces** se abre el selector nativo del sistema con las mismas seis opciones, y al elegir una la lista vuelve a la página 1.
- **Dado** un ancho menor a 768 px, **cuando** veo los platos, **entonces** van en 2 columnas, cada tarjeta muestra foto, nombre, precio, calificación y los botones "Agregar" y "Comprar" apilados, sin que nada se corte; las tarjetas pueden tener alturas distintas y cada una queda justo debajo de la anterior de su columna, sin huecos, y el orden se lee de izquierda a derecha (1.º a la izquierda, 2.º a la derecha, y así); desde 768 px vuelven las 3 columnas en filas.
- **Dado** la carga de la lista, **cuando** se muestran los esqueletos, **entonces** usan la misma cantidad de columnas que la grilla.

## Casos borde

- Una categoría desconocida en la URL no marca ningún chip (como hoy).
- Con una sola categoría o ninguna, la fila muestra solo "Todos" y los chips que haya.
- Sin resultados no se muestran conteo ni selector, como hoy.

## Fuera de alcance

- El detalle de plato, el carrito y el resto de pantallas (historias aparte).
- Una hoja inferior propia para el orden o filtros adicionales.
- Cambiar los criterios de orden o la paginación.

## Decisiones de la clarificación

- **Chips horizontales** y no select ni hoja inferior: muestran todas las opciones de un vistazo.
- **Select nativo compacto** para el orden: en iOS y Android usa el selector del sistema, sin componente nuevo.
- **Botones apilados** en la tarjeta móvil: en ~140 px útiles dos botones lado a lado no caben.

## Preguntas abiertas

Ninguna.
