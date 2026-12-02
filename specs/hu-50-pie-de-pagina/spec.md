# Spec: HU-50 — Pie de página de la tienda

**Épica**: [E2. Catálogo de productos](../../docs/epicas.md#e2)
**Estado**: En implementación

## Objetivo

Que todas las pantallas de la tienda terminen con un pie de página con una sección "Sobre nosotros" y los datos del negocio, como se espera en una tienda en línea, y que deje preparado el lugar donde irá el enlace al Libro de Reclamaciones (HU-51).

## Actor(es)

Visitante y Cliente.

## Contexto (qué ya existe y qué falta)

- `Layout` envuelve las pantallas de la tienda (inicio, menú, detalle de plato, carrito, checkout y todo `/perfil`) solo con el encabezado y el contenido: la página termina sin ningún cierre.
- Las pantallas de registro, inicio de sesión y recuperación de contraseña no usan `Layout`, y el panel `/admin` tiene el suyo (`AdminLayout`).
- No hay en el proyecto datos del negocio para mostrar (razón social, RUC, dirección, teléfono, horario).
- El Libro de Reclamaciones es una historia aparte (HU-51); la ley exige que su enlace sea visible y permanente en la tienda en línea, y el pie es el lugar para ponerlo.

## Criterios de aceptación

- **Dado** cualquier pantalla de la tienda (inicio, menú, detalle de plato, carrito, pasos del checkout, resultado del pedido y las pantallas de Mi cuenta: Mi información, Mis direcciones, Mis pedidos y el detalle de un pedido), **cuando** llego al final de la página, **entonces** veo el pie de página.
- **Dado** una pantalla con poco contenido, **cuando** se muestra en una ventana alta, **entonces** el pie queda pegado al borde inferior de la ventana, no flotando a mitad de pantalla.
- **Dado** una pantalla con mucho contenido, **cuando** hago scroll, **entonces** el pie aparece después de todo el contenido, sin taparlo.
- **Dado** el pie, **cuando** lo leo, **entonces** veo una sección "Sobre nosotros" con el nombre "Cevichería Salazar" y una descripción breve del negocio.
- **Dado** el pie, **cuando** lo leo, **entonces** veo los datos del negocio que se hayan definido (razón social, RUC, dirección, teléfono y horario de atención), y una línea de derechos con el año actual y el nombre "Cevichería Salazar"; un dato que no esté definido no deja una fila vacía, y sin ningún dato no aparece la sección "Datos del negocio".
- **Dado** una pantalla ancha, **cuando** veo el pie, **entonces** sus secciones van en columnas; en un celular van apiladas, sin scroll horizontal.
- **Dado** que uso solo el teclado o un lector de pantalla, **cuando** recorro el pie, **entonces** es una región de cierre identificable, se lee en orden y su texto tiene el contraste del design system.
- **Dado** una notificación flotante, **cuando** aparece, **entonces** se sigue viendo por encima del pie (usa `NOTICE_POSITION`).
- **Dado** las pantallas de registro, inicio de sesión y recuperación de contraseña, y el panel `/admin`, **cuando** las abro, **entonces** no muestran el pie.

## Casos borde

- El pie no repite la navegación del encabezado (Carta, Mis pedidos, Mi cuenta): ya están ahí.
- Si no hay ningún dato del negocio definido, el pie solo muestra "Sobre nosotros" y los derechos (el estado inicial, mientras el negocio entrega sus datos).
- En el checkout el pie no debe distraer del flujo de compra: es discreto y no compite con los botones de continuar o pagar.

## Fuera de alcance

- El Libro de Reclamaciones y su enlace (HU-51): esta historia no incluye el enlace para no dejar uno roto.
- Redes sociales, formulario de contacto, boletín de correo y páginas legales (términos y condiciones, política de privacidad).
- Editar los datos del negocio desde el panel de administración.
- Un pie de página para el panel `/admin` o para las pantallas de autenticación.

## Decisiones de la clarificación

- **Sin enlaces de navegación**: el encabezado ya tiene la Carta, Mis pedidos y Mi cuenta; el pie no los repite. Su único enlace será el del Libro de Reclamaciones, que agrega HU-51.
- **Datos del negocio**: el pie se presenta como "Cevichería Salazar" (también en la línea de derechos). La razón social, el RUC, la dirección, el teléfono y el horario se muestran solo cuando el negocio los entregue; mientras no haya ninguno, la sección "Datos del negocio" no aparece. Viven como constantes de configuración del frontend, no se editan desde el panel, y un dato sin valor no deja una fila vacía.
- **Texto de "Sobre nosotros"**: lo redacta el equipo a partir de lo que ya dice la tienda (ceviches, chicharrones y bebidas; entrega a domicilio o recojo): "Cevichería Salazar prepara ceviches, chicharrones y bebidas para disfrutar en casa. Haz tu pedido en línea y recíbelo en tu puerta o pasa a recogerlo a nuestro local." El negocio puede ajustarlo cambiando una constante.
- **Sin redes sociales** hasta que el negocio entregue sus cuentas.
- **Sin enlace al Libro de Reclamaciones** en esta historia: lo agrega HU-51 en el espacio ya previsto del pie.

## Preguntas abiertas

Ninguna.
