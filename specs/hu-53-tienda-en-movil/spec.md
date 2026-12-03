# Spec: HU-53 — Navegación y página de inicio en móvil

**Épica**: [E2. Catálogo de productos](../../docs/epicas.md#e2)
**Estado**: Hecha

## Objetivo

Que la tienda se use cómodamente desde un celular: una navegación al alcance del pulgar, un encabezado que no se aprieta, textos con un tamaño adecuado y los platos favoritos de la página de inicio en un formato que se lea bien en una pantalla angosta.

## Actor(es)

Visitante y Cliente (Administrador, para cerrar sesión o entrar al panel desde la tienda).

## Contexto (qué ya existe y qué falta)

- El encabezado es una cuadrícula fija (logo, "Carta", buscador, carrito y sesión) pensada para escritorio: en 360–390 px no cabe.
- La escala tipográfica de `tokens.json` tiene un solo juego de tamaños (título de 32 px, texto de 15 px), grande para una pantalla de celular.
- Los favoritos de la página de inicio (HU-46) se muestran en 2 columnas cuadradas de ~165 px: el título, el precio y el botón "Agregar" no caben y tapan la foto y la etiqueta "Más vendido".
- Las demás pantallas (carta, detalle, carrito, checkout, perfil, autenticación y `/admin`) se adaptan en historias aparte; esta solo deja la base compartida.

## Criterios de aceptación

- **Dado** una pantalla de la tienda con ancho menor a 768 px, **cuando** la abro, **entonces** el encabezado muestra solo el logo y el buscador a ancho completo.
- **Dado** esa misma pantalla, **cuando** miro el borde inferior, **entonces** hay una barra fija con Inicio, Carta, Carrito y Cuenta, la sección actual está marcada y el contenido y el pie de página no quedan tapados por ella.
- **Dado** que el carrito tiene productos, **cuando** miro la barra, **entonces** el ícono del carrito muestra la cantidad y un lector de pantalla la anuncia.
- **Dado** que no tengo sesión, **cuando** toco "Ingresar", **entonces** voy a iniciar sesión y, al terminar, regreso a la pantalla donde estaba.
- **Dado** que tengo sesión, **cuando** toco "Cuenta", **entonces** se abre un menú con Mi perfil y Mis pedidos (cliente) o Panel de administración (administrador) y Cerrar sesión; se cierra con Escape, al tocar fuera o al cambiar de pantalla.
- **Dado** que cierro sesión desde el menú y el servidor no responde, **cuando** falla, **entonces** veo el aviso "No pudimos cerrar tu sesión" y la sesión sigue activa.
- **Dado** una notificación flotante en móvil, **cuando** aparece, **entonces** queda por encima de la barra inferior, sin taparla.
- **Dado** un ancho menor a 768 px, **cuando** leo cualquier pantalla, **entonces** los textos usan una escala tipográfica compacta; desde 768 px se mantiene la de escritorio.
- **Dado** la página de inicio con un ancho menor a 1024 px, **cuando** veo "Los favoritos de la casa", **entonces** los platos van en una fila con desplazamiento lateral que se detiene en cada tarjeta, con la siguiente asomándose por el borde.
- **Dado** la página de inicio desde 1024 px, **cuando** veo los favoritos, **entonces** se mantiene el bento de 4 columnas con el primer plato grande.
- **Dado** un ancho de 768 px o más, **cuando** miro el encabezado, **entonces** no hay barra inferior y el encabezado es el de antes.

## Casos borde

- Mientras se carga la sesión, la celda de Cuenta queda vacía para que la barra no salte.
- Las pantallas sin `Layout` (autenticación y `/admin`) no muestran la barra.
- Al imprimir (por ejemplo la hoja de reclamación) la barra no aparece.
- En iPhone la barra respeta el área segura inferior.

## Fuera de alcance

- Adaptar a móvil la carta, el detalle de plato, el carrito, el checkout, Mi cuenta, autenticación y el panel `/admin` (historias aparte).
- Un carrito emergente en móvil: el ícono lleva directo a `/cart`.
- Flechas o indicadores de posición en el carrusel de favoritos.
- Forzar 16 px en los campos de formulario para evitar el zoom de iOS.

## Decisiones de la clarificación

- **Barra inferior** (y no menú hamburguesa ni buscador colapsable): es el patrón de las apps de pedidos y deja las cuatro acciones al alcance del pulgar.
- **Escala móvil** definida sobrescribiendo las variables `--type-*` bajo 768 px en `tokens.css`; `tokens.json` conserva los valores de escritorio.
- **Favoritos en carrusel** (y no lista ni tarjetas de foto limpia): conserva el estilo de foto con texto encima sin apretarlo.
- **Corte de la navegación en `md`** (768 px) y del carrusel en `lg` (1024 px).

## Preguntas abiertas

Ninguna.
