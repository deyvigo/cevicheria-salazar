# Spec: HU-59 — Mi cuenta en móvil

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: Hecha

## Objetivo

Que en un celular la pestaña "Cuenta" de la barra inferior abra una pantalla con todas las secciones del perfil, en vez de un menú flotante incompleto, y que cada sección use todo el ancho de la pantalla.

## Actor(es)

Cliente.

## Contexto (qué ya existe y qué falta)

- La pestaña "Cuenta" de la barra inferior (HU-53) abre un menú flotante con el nombre, "Mi perfil", "Mis pedidos" y "Cerrar sesión". No ofrece "Mis direcciones" y la pestaña solo se marca mientras el menú está abierto, no cuando estoy dentro del perfil.
- El perfil muestra el menú lateral de secciones (Mi información, Mis direcciones, Mis pedidos) junto al contenido en cualquier ancho. En un celular el menú ocupa más de la mitad de la pantalla y el contenido queda apretado.
- En escritorio, "Mi perfil" del menú del nombre lleva a Mi información y el menú lateral sirve para cambiar de sección.

## Criterios de aceptación

- **Dado** que soy cliente y el ancho es menor a 768 px, **cuando** toco "Cuenta" en la barra inferior, **entonces** se abre la pantalla Mi cuenta, sin menú flotante.
- **Dado** que estoy en Mi cuenta o en cualquier sección del perfil en un ancho menor a 768 px, **cuando** miro la barra inferior, **entonces** la pestaña "Cuenta" aparece marcada como la actual.
- **Dado** la pantalla Mi cuenta, **cuando** la abro, **entonces** veo un saludo con mi nombre, mi correo, las secciones Mi información, Mis direcciones y Mis pedidos (cada una con su ícono, a todo el ancho y con un indicador de que abre otra pantalla) y, al final, "Cerrar sesión".
- **Dado** la pantalla Mi cuenta, **cuando** toco una sección, **entonces** se abre esa sección desde arriba.
- **Dado** la pantalla Mi cuenta, **cuando** toco "Cerrar sesión", **entonces** se cierra mi sesión y voy al inicio con el aviso de sesión cerrada, como desde el menú del nombre.
- **Dado** que no se pudo cerrar la sesión (sin respuesta del servidor), **cuando** toco "Cerrar sesión" en Mi cuenta, **entonces** veo el aviso "No pudimos cerrar tu sesión" y sigo en Mi cuenta.
- **Dado** una sección del perfil (Mi información, Mis direcciones o Mis pedidos) en un ancho menor a 768 px, **cuando** la abro, **entonces** no se muestra el menú lateral, el contenido ocupa todo el ancho y arriba hay un enlace "Volver" que lleva a Mi cuenta.
- **Dado** el detalle de un pedido en un ancho menor a 768 px, **cuando** lo abro, **entonces** no se muestra el menú lateral y conserva su enlace "Volver a mis pedidos", sin un segundo "Volver".
- **Dado** un ancho de 768 px o más, **cuando** entro a `/perfil`, **entonces** voy a Mi información y el perfil se ve como antes, con el menú lateral; el menú del nombre del navegador superior no cambia.

## Casos borde

- Si estoy en Mi cuenta y la pantalla pasa a 768 px o más (girar una tablet, agrandar la ventana), voy a Mi información.
- Tocar "Cuenta" estando ya en Mi cuenta la deja arriba, como las demás pestañas (HU-58).
- Una ruta inexistente dentro del perfil también se muestra sin menú lateral y con "Volver" a Mi cuenta.
- El administrador no cambia: su pestaña "Cuenta" sigue abriendo el menú flotante con "Panel de administración" y "Cerrar sesión".

## Fuera de alcance

- Lo que hay dentro de cada sección (formularios, tarjetas de direcciones, lista y detalle de pedidos) en móvil.
- El panel de administración.
- Visitantes sin sesión: su pestaña sigue siendo "Ingresar".

## Decisiones de la clarificación

- **Pantalla en vez de menú flotante**, como en las apps de delivery: la pestaña lleva a una pantalla y se marca como las otras tres.
- **Solo para clientes**: el menú flotante del administrador se queda como está.
- **Mi cuenta solo en móvil**: en escritorio el menú lateral ya muestra las secciones, así que `/perfil` sigue llevando a Mi información.

## Preguntas abiertas

Ninguna.
