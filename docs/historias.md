# Historias de usuario — App e-commerce Salazar SAC

Cada historia indica la épica a la que pertenece. Las épicas están descritas en [epicas.md](epicas.md).

<a id="e0"></a>

## [E0. Fundamentos del proyecto](epicas.md#e0)

Historias técnicas (HT): trabajo necesario para el proyecto que no entrega valor directo al cliente final.

| ID    | Historia técnica                                                                                                                    | Prioridad |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------- | --------- |
| HT-01 | Elaborar el documento de visión y alcance del producto (objetivos, stakeholders, roles Scrum).                                      | Alta      |
| HT-02 | Levantar y validar requerimientos con Salazar SAC (pasarela de pagos, zonas de delivery, horario de atención, tipo de panel admin). | Alta      |
| HT-03 | Elaborar el Product Backlog inicial priorizado, la Definición de Listo (DoR) y la Definición de Hecho (DoD).                        | Alta      |
| HT-04 | Elaborar el diagrama de casos de uso.                                                                                               | Alta      |
| HT-05 | Elaborar el diagrama de arquitectura del sistema.                                                                                   | Alta      |
| HT-06 | Elaborar el modelo de base de datos (diagrama entidad-relación).                                                                    | Alta      |
| HT-07 | Elaborar el diagrama de despliegue.                                                                                                 | Alta      |
| HT-08 | Diseñar los prototipos de pantallas (wireframes) de los flujos principales.                                                         | Media     |
| HT-09 | Configurar el entorno: repositorio, estrategia de ramas, proyecto base y base de datos de desarrollo.                               | Alta      |
| HT-10 | Configurar el almacenamiento de imágenes compatible con S3 (Garage) y usar el SDK de AWS S3 en el backend, en desarrollo y producción. | Alta      |
| HT-11 | Crear al arrancar una cuenta de administrador por defecto, configurada en `application.yml`, si todavía no existe.                 | Alta      |
| HT-12 | Aplicar la escala tipográfica del design system en toda la web (tienda y panel) para que los textos tengan tamaños coherentes y ninguno quede fuera de la escala. | Media     |

<a id="e1"></a>

## [E1. Autenticación y registro](epicas.md#e1)

| ID    | Historia de usuario                                                                                             | Prioridad |
| ----- | --------------------------------------------------------------------------------------------------------------- | --------- |
| HU-01 | Como visitante, quiero registrarme con mi correo, nombre, teléfono y contraseña para poder hacer pedidos.       | Alta      |
| HU-02 | Como cliente, quiero iniciar sesión con mi correo y contraseña para acceder a mi cuenta.                        | Alta      |
| HU-03 | Como cliente, quiero recuperar mi contraseña mediante mi correo para no perder acceso a mi cuenta.              | Media     |
| HU-04 | Como cliente, quiero mantener mi sesión iniciada para no tener que ingresar mis datos cada vez que abro la app. | Media     |
| HU-05 | Como cliente, quiero cerrar sesión para proteger mi cuenta si uso un dispositivo compartido.                    | Media     |
| HU-06 | Como visitante, quiero registrarme o iniciar sesión con Google para hacerlo más rápido.                         | Baja      |
| HU-49 | Como cliente, quiero que el correo de recuperación de contraseña tenga el mismo diseño que los demás correos de la cevichería, con un botón claro para crear mi nueva contraseña, para reconocerlo fácilmente y saber qué hacer. | Baja      |

<a id="e2"></a>

## [E2. Catálogo de productos](epicas.md#e2)

| ID    | Historia de usuario                                                                                                                        | Prioridad |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| HU-07 | Como cliente, quiero ver los platos organizados por categorías (ceviches, chicharrones, bebidas, etc.) para encontrar rápido lo que busco. | Alta      |
| HU-08 | Como cliente, quiero ver el detalle de un plato (foto, descripción, precio) para decidir si lo pido.                                       | Alta      |
| HU-09 | Como cliente, quiero buscar platos por nombre para encontrarlos sin recorrer todo el catálogo.                                             | Media     |
| HU-10 | Como cliente, quiero saber si un plato está agotado o no disponible para no intentar pedirlo.                                              | Alta      |
| HU-11 | Como cliente, quiero ver las promociones o platos destacados para aprovechar ofertas.                                                      | Baja      |
| HU-41 | Como cliente, quiero dejar una reseña (calificación y comentario) en los platos que ya compré, y leer las reseñas de otros clientes al final del detalle del plato, para compartir mi opinión y decidir mejor qué pedir. | Media     |
| HU-45 | Como visitante, quiero ver al entrar a la tienda una imagen principal con la propuesta del restaurante y un acceso directo a la carta, para saber dónde estoy y empezar a pedir. | Media     |
| HU-46 | Como visitante, quiero ver en la página de inicio los platos más vendidos en una grilla destacada, y agregarlos al carrito desde ahí, para decidir rápido qué pedir. | Media     |
| HU-50 | Como visitante, quiero ver al final de cada pantalla de la tienda un pie de página con información sobre el negocio, para conocerlo y saber cómo contactarlo. | Media     |
| HU-53 | Como visitante o cliente, quiero usar la tienda desde mi celular con una barra de navegación inferior, textos de tamaño adecuado y los platos favoritos en un carrusel, para pedir cómodamente sin apretar la pantalla. | Alta      |
| HU-54 | Como visitante o cliente, quiero ver la carta en mi celular con las categorías en una fila de chips, un selector de orden compacto y los platos en dos columnas, para encontrar y elegir un plato sin apretar la pantalla. | Alta      |
| HU-55 | Como visitante o cliente, quiero ver el detalle de un plato en mi celular en una sola columna, con la foto, los datos y la compra uno debajo del otro, para decidir y agregarlo sin hacer zoom. | Alta      |
| HU-58 | Como visitante o cliente, quiero que en mi celular las notificaciones sean compactas y que las pantallas que abro desde la barra inferior o el pie de página empiecen desde arriba, para que no tapen media pantalla mientras sigo pidiendo ni tenga que buscar el inicio de cada pantalla. | Media     |

<a id="e3"></a>

## [E3. Carrito de compras](epicas.md#e3)

El carrito no requiere cuenta. El inicio de sesión se exige recién al realizar el pedido (ver [E4](#e4)).

| ID    | Historia de usuario                                                                                                                                   | Prioridad |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------- | --------- |
| HU-12 | Como visitante, quiero agregar platos al carrito para armar mi pedido.                                                                                | Alta      |
| HU-13 | Como visitante, quiero modificar la cantidad o eliminar platos del carrito para ajustar mi pedido.                                                    | Alta      |
| HU-14 | Como visitante, quiero ver el subtotal, el costo de delivery y el total para saber cuánto voy a pagar.                                                | Alta      |
| HU-15 | Como visitante, quiero agregar una nota a un plato (por ejemplo, "sin ají") para personalizar mi pedido.                                              | Media     |
| HU-16 | Como visitante, quiero que mi carrito se conserve si cierro la app, aunque no haya iniciado sesión, para no perder mi selección.                      | Alta      |
| HU-35 | Como visitante, quiero que los productos de mi carrito se mantengan al iniciar sesión o registrarme, para no perder mi selección al momento de pagar. | Alta      |
| HU-39 | Como visitante, quiero ver un resumen de mi carrito al pasar el cursor sobre el ícono del carrito del navegador superior, con opciones para ajustar cantidades, eliminar platos y vaciar el carrito, para revisar y modificar mi pedido sin salir de la página en la que estoy. | Media     |

<a id="e4"></a>

## [E4. Checkout y pagos](epicas.md#e4)

| ID    | Historia de usuario                                                                                                                  | Prioridad |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------ | --------- |
| HU-17 | Como cliente, quiero elegir entre entrega a domicilio (con una dirección guardada o nueva) o recojo en tienda, y ver el costo de delivery según mi zona, para recibir mi pedido como prefiera. | Alta      |
| HU-18 | Como cliente, quiero elegir entre pago en línea o contraentrega para pagar de la forma que prefiera.                                 | Alta      |
| HU-19 | Como cliente, quiero pagar con tarjeta a través de la pasarela de pagos para completar mi pedido en línea.                           | Alta      |
| HU-20 | Como cliente, quiero indicar si pagaré en efectivo (y con cuánto) o con POS/Yape al recibir, para que el repartidor venga preparado. | Alta      |
| HU-21 | Como cliente, quiero recibir una confirmación con el número de pedido para tener constancia de mi compra.                            | Alta      |
| HU-22 | Como cliente, quiero que se me informe si el pago fue rechazado para intentarlo de nuevo o cambiar de método.                        | Alta      |
| HU-38 | Como visitante, quiero ver en el carrito los pasos de la compra (carrito, inicio de sesión si aún no entré, entrega, pago y listo) para saber en qué punto estoy y qué falta. | Media     |
| HU-42 | Como cliente, quiero ingresar un código de descuento (cupón) al pagar y ver el descuento aplicado en el resumen y en mi pedido, para aprovechar las promociones del negocio. | Media     |
| HU-57 | Como visitante o cliente, quiero revisar mi carrito y completar el checkout desde mi celular sin columnas apretadas ni controles que se pisen, para terminar mi pedido cómodamente. | Alta      |

<a id="e5"></a>

## [E5. Perfil del cliente](epicas.md#e5)

| ID    | Historia de usuario                                                                                                                | Prioridad |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------- | --------- |
| HU-23 | Como cliente, quiero ver y editar mis datos personales para mantenerlos actualizados.                                              | Media     |
| HU-24 | Como cliente, quiero guardar varias direcciones de entrega para no escribirlas en cada pedido.                                     | Media     |
| HU-25 | Como cliente, quiero ver el historial de mis pedidos para revisar lo que he comprado.                                              | Media     |
| HU-26 | Como cliente, quiero ver el estado de mi pedido actual (recibido, en preparación, en camino, entregado) para saber cuándo llegará. | Alta      |
| HU-27 | Como cliente, quiero repetir un pedido anterior para ahorrar tiempo.                                                               | Baja      |
| HU-40 | Como cliente, quiero entrar a Mis pedidos desde el menú de mi nombre y abrir un pedido con un clic para ver su detalle completo (platos, entrega, pago y estado) sin salir de mi perfil. | Media     |
| HU-48 | Como cliente, quiero que cada correo sobre el estado de mi pedido me muestre una línea con los pasos que ya pasó y los que faltan, para saber en qué punto está sin abrir la web. | Media     |
| HU-59 | Como cliente, quiero que en mi celular la pestaña Cuenta abra una pantalla con mis datos, mis direcciones, mis pedidos y el cierre de sesión, y que cada sección use todo el ancho, para gestionar mi cuenta sin menús apretados. | Media     |
| HU-60 | Como cliente, quiero ver Mi información en mi celular con cada dato debajo de su etiqueta y botones a todo el ancho, para leer mis datos completos y editarlos sin apretar la pantalla. | Media     |
| HU-61 | Como cliente, quiero que en mi celular el botón para agregar una dirección ocupe todo el ancho y que todas mis direcciones tengan sus botones en el mismo lugar, para tocarlos con facilidad. | Baja      |
| HU-62 | Como cliente, quiero ver Mis pedidos y el detalle de cada pedido en mi celular con tarjetas compactas, el progreso a todo el ancho, una paginación que quepa en una fila y montos sin cortes, para revisar mis pedidos sin desplazarme tanto. | Media     |
| HU-51 | Como visitante o cliente, quiero presentar un reclamo o una queja desde la tienda con una Hoja de Reclamación virtual, enlazada en el pie de página, y recibir una copia por correo, para hacer valer mis derechos como consumidor. | Alta      |
| HU-56 | Como visitante o cliente, quiero llenar la Hoja de Reclamación y leer su constancia desde mi celular sin textos apretados, para presentar mi reclamo desde cualquier lugar. | Media     |

<a id="e6"></a>

## [E6. Panel de administración](epicas.md#e6)

| ID    | Historia de usuario                                                                                                              | Prioridad |
| ----- | -------------------------------------------------------------------------------------------------------------------------------- | --------- |
| HU-28 | Como administrador, quiero iniciar sesión en el mismo login que los clientes y llegar a un panel con navegación vertical (Platos, Categorías, Pedidos, Reportes) para gestionar el negocio de forma segura. | Alta      |
| HU-29 | Como administrador, quiero crear, editar y eliminar platos (con foto, precio y categoría) para mantener el catálogo actualizado. | Alta      |
| HU-30 | Como administrador, quiero marcar platos como disponibles o agotados para reflejar el stock del día.                             | Alta      |
| HU-31 | Como administrador, quiero gestionar las categorías del catálogo para organizar la carta.                                        | Media     |
| HU-32 | Como administrador, quiero ver los pedidos entrantes en tiempo real para prepararlos a tiempo.                                   | Alta      |
| HU-33 | Como administrador, quiero cambiar el estado de un pedido para que el cliente vea su avance.                                     | Alta      |
| HU-34 | Como administrador, quiero ver un reporte de ventas por día y por método de pago para controlar los ingresos.                    | Baja      |
| HU-36 | Como administrador, quiero ver y editar mis datos personales y cambiar mi contraseña desde el panel para mantener mi cuenta actualizada y segura. | Media     |
| HU-37 | Como administrador, quiero gestionar las zonas de precio del delivery sobre un mapa (crear, editar y eliminar polígonos con su tarifa) para cobrar el envío según el destino del cliente. | Media     |
| HU-43 | Como administrador, quiero crear, editar y activar o desactivar los códigos de descuento desde el panel, con sus usos por persona y su cantidad de cupos, para gestionar las promociones sin tocar la base de datos. | Media     |
| HU-44 | Como administrador, quiero ver los pedidos que usaron cada cupón, entrando desde sus usos en la sección Cupones a Pedidos filtrado por ese código, para saber quiénes lo aprovecharon y en qué estado están esos pedidos. | Baja      |
| HU-47 | Como administrador, quiero que las fotos que subo a los platos se optimicen solas (en formato WebP y a un tamaño adecuado) para que la tienda cargue rápido sin tener que preparar las imágenes antes. | Media     |
| HU-52 | Como administrador, quiero ver los reclamos y quejas del Libro de Reclamaciones en una tabla del panel, abrir cada hoja y responderla desde ahí, para atenderlas dentro del plazo sin depender del correo. | Alta      |
| HU-63 | Como administrador, quiero editar desde el panel los datos del negocio que se muestran en el pie de página y en la Hoja de Reclamación, y el correo que recibe los avisos del Libro de Reclamaciones, para mantenerlos al día sin tocar la configuración ni volver a desplegar. | Media     |
| HU-64 | Como administrador, quiero agregar, quitar y ordenar (arrastrándolas) las fotos del carrusel de la página de inicio desde el panel, para renovar la portada de la tienda sin volver a desplegar. | Media     |
