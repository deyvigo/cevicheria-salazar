# Cronograma — App e-commerce Salazar SAC

Duración de cada sprint: 3 semanas (lunes a viernes). Historias en [historias.md](historias.md).

## Vista general

| Sprint   | Inicio     | Fin        | Objetivo                                                    |
| -------- | ---------- | ---------- | ----------------------------------------------------------- |
| Sprint 0 | 07/09/2026 | 25/09/2026 | Documentación inicial, diagramas, entorno, registro y login |
| Sprint 1 | 28/09/2026 | 16/10/2026 | Catálogo de productos y carrito de compras                  |
| Sprint 2 | 19/10/2026 | 06/11/2026 | Perfil del cliente: direcciones de entrega                  |
| Sprint 3 | 09/11/2026 | 04/12/2026 | Confirmación del pedido y gestión de pedidos del panel     |

---

## Sprint 0 (07/09/2026 – 25/09/2026)

**Objetivo del sprint:** contar con el alcance validado, los diagramas base del sistema, el entorno de desarrollo listo y el registro e inicio de sesión funcionando.

### Elementos del backlog incluidos

| ID    | Elemento                                              | Tipo    | Semana | Hecho |
| ----- | ----------------------------------------------------- | ------- | ------ | ----- |
| HT-01 | Documento de visión y alcance                         | Técnica | 1      | ✓ |
| HT-02 | Levantamiento y validación de requerimientos          | Técnica | 1      | ✓ |
| HT-03 | Product Backlog inicial, DoR y DoD                    | Técnica | 1      | ✓ |
| HT-04 | Diagrama de casos de uso                              | Técnica | 2      | ✓ |
| HT-05 | Diagrama de arquitectura                              | Técnica | 2      | ✓ |
| HT-06 | Modelo de base de datos                               | Técnica | 2      | ✓ |
| HT-07 | Diagrama de despliegue                                | Técnica | 2      | ✓ |
| HT-08 | Prototipos de pantallas                               | Técnica | 3      | ✓ |
| HT-09 | Configuración del entorno                             | Técnica | 3      | ✓ |
| HU-01 | Registrarse con correo, nombre, teléfono y contraseña | Usuario | 3      | ✓ |
| HU-02 | Iniciar sesión con correo y contraseña                | Usuario | 3      | ✓ |

### Distribución por semana

| Semana | Fechas        | Enfoque                               | Elementos                  |
| ------ | ------------- | ------------------------------------- | -------------------------- |
| 1      | 07/09 – 11/09 | Documentación inicial                 | HT-01, HT-02, HT-03        |
| 2      | 14/09 – 18/09 | Diagramas                             | HT-04, HT-05, HT-06, HT-07 |
| 3      | 21/09 – 25/09 | Prototipos, entorno, registro y login | HT-08, HT-09, HU-01, HU-02 |

### Eventos Scrum

| Evento               | Fecha              |
| -------------------- | ------------------ |
| Sprint Planning      | 07/09/2026         |
| Daily Scrum          | Diario, 15 minutos |
| Sprint Review        | 25/09/2026         |
| Sprint Retrospective | 25/09/2026         |

### Entregables al cierre

- Documento de visión y alcance
- Backlog priorizado con DoR y DoD
- Diagramas de casos de uso, arquitectura, base de datos y despliegue
- Prototipos de pantallas
- Repositorio configurado con el proyecto base
- Registro funcional (HU-01)
- Login funcional (HU-02)

---

## Sprint 1 (28/09/2026 – 16/10/2026)

**Objetivo del sprint:** cerrar lo que falta de autenticación (Google, mantener sesión, cerrar sesión y recuperar contraseña), y que el Cliente/Visitante pueda ver la carta organizada por categorías, buscar y revisar el detalle de cada plato, y armar su pedido en un carrito que se conserve sin necesidad de cuenta.

### Elementos del backlog incluidos

| ID    | Elemento                                                       | Tipo    | Prioridad | Semana | Hecho |
| ----- | --------------------------------------------------------------- | ------- | --------- | ------ | ----- |
| HU-06 | Registrarse o iniciar sesión con Google                         | Usuario | Baja      | 1      | ✓ |
| HU-04 | Mantener la sesión iniciada                                     | Usuario | Media     | 1      | ✓ |
| HU-05 | Cerrar sesión                                                    | Usuario | Media     | 1      | ✓ |
| HU-03 | Recuperar contraseña por correo                                  | Usuario | Media     | 1      | ✓ |
| HU-07 | Ver platos organizados por categorías                           | Usuario | Alta      | 1      | ✓ |
| HT-10 | Almacenamiento de imágenes (Garage y SDK de AWS S3)              | Técnica | Alta      | 2      | ✓ |
| HU-08 | Ver detalle de un plato (foto, descripción, precio)              | Usuario | Alta      | 2      | ✓ |
| HU-10 | Saber si un plato está agotado o no disponible                  | Usuario | Alta      | 2      | ✓ |
| HU-09 | Buscar platos por nombre                                         | Usuario | Media     | 2      | ✓ |
| HU-11 | Ver promociones o platos destacados                              | Usuario | Baja      | 2      | ✓ |
| HU-12 | Agregar platos al carrito                                        | Usuario | Alta      | 2      | ✓ |
| HU-13 | Modificar cantidad o eliminar platos del carrito                 | Usuario | Alta      | 3      | ✓ |
| HU-14 | Ver subtotal, costo de delivery y total                         | Usuario | Alta      | 3      | ✓ |
| HU-16 | Conservar el carrito aunque cierre la app sin iniciar sesión     | Usuario | Alta      | 3      | ✓ |
| HU-35 | Conservar el carrito al iniciar sesión o registrarse             | Usuario | Alta      | 3      | ✓ |
| HT-11 | Cuenta de administrador por defecto (configurada en `application.yml`) | Técnica | Alta | 3 | ✓ |
| HU-28 | Iniciar sesión como administrador y acceder al panel `/admin`   | Usuario | Alta      | 3      | ✓ |
| HU-23 | Ver y editar mis datos personales                               | Usuario | Media     | 3      | ✓ |
| HU-36 | Ver y editar mis datos personales y cambiar mi contraseña (administrador) | Usuario | Media | 3 | ✓ |

### Distribución por semana

| Semana | Fechas        | Enfoque                                                        | Elementos                               |
| ------ | ------------- | ----------------------------------------------------------------- | ----------------------------------------- |
| 1      | 28/09 – 02/10 | Cierre de autenticación (Google, sesión, contraseña); inicio del catálogo | HU-06, HU-04, HU-05, HU-03, HU-07 |
| 2      | 05/10 – 09/10 | Almacenamiento de imágenes; catálogo: detalle, disponibilidad, búsqueda y destacados; inicio del carrito | HT-10, HU-08, HU-10, HU-09, HU-11, HU-12 |
| 3      | 12/10 – 16/10 | Carrito: cantidades, totales y persistencia; acceso al panel de administración; datos personales del cliente y del administrador | HU-13, HU-14, HU-16, HU-35, HT-11, HU-28, HU-23, HU-36 |

### Eventos Scrum

| Evento               | Fecha              |
| --------------------- | ------------------ |
| Sprint Planning       | 28/09/2026         |
| Daily Scrum           | Diario, 15 minutos |
| Sprint Review         | 16/10/2026         |
| Sprint Retrospective  | 16/10/2026         |

### Entregables al cierre

- Épica E1 completa: login con Google, mantener sesión, cerrar sesión y recuperar contraseña (HU-03 a HU-06)
- Catálogo de productos navegable por categorías, con detalle, búsqueda, disponibilidad y destacados (HU-07 a HU-11)
- Carrito de compras funcional sin necesidad de cuenta, con totales y persistencia al iniciar sesión o registrarse (HU-12 a HU-14, HU-16, HU-35)
- Cuenta de administrador por defecto y acceso al panel `/admin` desde el mismo login, con navegación vertical por secciones (HT-11, HU-28)
- Ver y editar los datos personales del cliente (HU-23)
- Ver y editar los datos personales del administrador y cambiar su contraseña desde el panel (HU-36)

---

## Sprint 2 (19/10/2026 – 06/11/2026)

**Objetivo del sprint:** que el Cliente pueda guardar y gestionar sus direcciones de entrega desde su perfil, y que el Administrador pueda gestionar las categorías y los platos del catálogo (incluida su disponibilidad) desde el panel. El resto del backlog del sprint se define en su Sprint Planning.

### Elementos del backlog incluidos

| ID    | Elemento                                                  | Tipo    | Prioridad | Semana | Hecho |
| ----- | --------------------------------------------------------- | ------- | --------- | ------ | ----- |
| HU-24 | Ver, crear, editar y eliminar mis direcciones de entrega | Usuario | Media     | 1      | ✓ |
| HU-31 | Gestionar las categorías del catálogo                     | Usuario | Media     | 1      | ✓ |
| HU-29 | Crear, editar y eliminar platos (con imágenes, precio y categoría) | Usuario | Alta | 1 | ✓ |
| HU-30 | Marcar platos como disponibles o agotados                 | Usuario | Alta      | 1      | ✓ |
| HU-37 | Gestionar las zonas de precio del delivery sobre un mapa | Usuario | Media     | 1      |✓ |
| HU-38 | Ver los pasos de la compra en el carrito (esqueleto del checkout; "Inicio de sesión" solo sin sesión) | Usuario | Media | 2 | ✓ |
| HU-17 | Seleccionar la dirección de entrega en el checkout (Entrega o Recojo en tienda, con costo de delivery por zona) | Usuario | Alta | 2 | ✓ |
| HU-18 | Elegir el método de pago en el checkout (pago en línea o contraentrega) | Usuario | Alta | 2 | ✓ |
| HU-19 | Pagar en línea con Mercado Pago (pedido pendiente de pago, webhook, código de pedido y de entrega) | Usuario | Alta | 3 | ✓ |
| HU-20 | Detallar el pago contraentrega (efectivo con monto opcional o Yape) y crear el pedido | Usuario | Alta | 3 | ✓ |
| HU-25 | Ver el historial de mis pedidos con su estado de entrega (En preparación, En camino, Entregado) | Usuario | Media | 3 | ✓ |

### Eventos Scrum

| Evento               | Fecha              |
| -------------------- | ------------------ |
| Sprint Planning      | 19/10/2026         |
| Daily Scrum          | Diario, 15 minutos |
| Sprint Review        | 06/11/2026         |
| Sprint Retrospective | 06/11/2026         |

---

## Sprint 3 (09/11/2026 – 04/12/2026)

**Objetivo del sprint:** que el Cliente reciba la confirmación de su pedido, con su número y un correo de confirmación, como paso final del checkout, y que el Administrador vea los pedidos en el panel, con actualización en tiempo real, y cambie su etapa de entrega. El resto del backlog del sprint se define en su Sprint Planning.

El sprint se extendió una semana (semana 4, 30/11 – 04/12) para optimizar las fotos de los platos al subirlas (HU-47) mejorar los correos de estado del pedido (HU-48) dar estilo al correo de recuperación de contraseña (HU-49) agregar un pie de página a la tienda (HU-50) sumar el Libro de Reclamaciones virtual (HU-51) atender sus reclamos desde el panel (HU-52) adaptar a móvil la navegación y la página de inicio (HU-53) la carta (HU-54) el detalle de plato (HU-55) el Libro de Reclamaciones (HU-56) el carrito y el checkout (HU-57) las notificaciones (HU-58) el perfil del cliente (HU-59) y sus secciones Mi información (HU-60) Mis direcciones (HU-61) y Mis pedidos (HU-62) editar los datos del negocio desde el panel (HU-63) y administrar las fotos del carrusel de inicio (HU-64); la revisión y la retrospectiva pasan al 04/12.

### Elementos del backlog incluidos

| ID    | Elemento                                                                             | Tipo    | Prioridad | Semana | Hecho |
| ----- | ------------------------------------------------------------------------------------ | ------- | --------- | ------ | ----- |
| HU-21 | Confirmar el pedido con su número y correo de confirmación (paso final del checkout) | Usuario | Alta      | 1      | ✓     |
| HU-32 | Ver los pedidos comprados en el panel, con filtros, orden y actualización en tiempo real (SSE) | Usuario | Alta      | 1      | ✓     |
| HU-33 | Cambiar la etapa de entrega de un pedido (En preparación, En camino, Entregado) desde el panel | Usuario | Alta      | 1      | ✓     |
| HU-39 | Ver un resumen del carrito al pasar el cursor sobre su ícono en el navegador superior | Usuario | Media     | 1      | ✓     |
| HU-40 | Ver el detalle de un pedido desde Mis pedidos y acceder a Mis pedidos desde el menú del nombre | Usuario | Media     | 2      | ✓     |
| HU-41 | Dejar reseñas (calificación y comentario) en los platos entregados y leerlas en el detalle del plato | Usuario | Media     | 2      | ✓     |
| HU-34 | Ver el reporte de ventas en el panel (por día y por método de pago, con platos más vendidos y filtros) | Usuario | Baja      | 2      | ✓     |
| HU-42 | Aplicar un cupón de descuento en el paso Pago del checkout                           | Usuario | Media     | 3      | ✓     |
| HU-43 | Gestionar los códigos de descuento desde el panel (usos por persona, cupos, activo) | Usuario | Media     | 3      | ✓     |
| HU-44 | Ver los pedidos que usaron un cupón (Pedidos filtrado por cupón desde Cupones)     | Usuario | Baja      | 3      | ✓     |
| HU-45 | Imagen principal (hero) de la página de inicio, con carrusel de fotos              | Usuario | Media     | 3      | ✓     |
| HU-46 | Platos más vendidos en la página de inicio (bento con relleno)                    | Usuario | Media     | 3      | ✓     |
| HU-47 | Optimizar las fotos de los platos al subirlas (WebP, hasta 1200 px de ancho)       | Usuario | Media     | 4      | ✓     |
| HU-48 | Mostrar en los correos del pedido una línea de pasos con íconos y el detalle del pedido (Recibido y Entregado/Recogido) | Usuario | Media     | 4      | ✓     |
| HU-49 | Dar al correo de recuperación de contraseña el mismo diseño que los demás correos, con un botón para crear la nueva contraseña | Usuario | Baja      | 4      | ✓     |
| HU-50 | Pie de página en las pantallas de la tienda, con "Sobre nosotros" y los datos del negocio | Usuario | Media     | 4      | ✓     |
| HU-51 | Libro de Reclamaciones virtual: hoja pública con constancia y copia por correo, enlazada desde el pie de página | Usuario | Alta      | 4      | ✓     |
| HU-52 | Reclamos en el panel de administración: tabla con plazo de respuesta, detalle y respuesta por correo | Usuario | Alta      | 4      | ✓     |
| HU-53 | Navegación y página de inicio en móvil: barra inferior, encabezado compacto, escala tipográfica móvil y favoritos en carrusel | Usuario | Alta      | 4      | ✓     |
| HU-54 | La carta en móvil: categorías en chips, orden compacto y platos en dos columnas | Usuario | Alta      | 4      | ✓     |
| HU-55 | El detalle de plato en móvil: una columna con foto, datos y compra, y reseñas sin desbordes | Usuario | Alta      | 4      | ✓     |
| HU-56 | El Libro de Reclamaciones en móvil: formulario y constancia a todo el ancho | Usuario | Media     | 4      | ✓     |
| HU-57 | El carrito y el checkout en móvil: resumen debajo, platos en dos filas, pasos compactos y tabla del pedido sin precio unitario | Usuario | Alta      | 4      | ✓     |
| HU-58 | Notificaciones compactas y centradas en móvil, y scroll al inicio al navegar desde la barra inferior o el pie | Usuario | Media     | 4      | ✓     |
| HU-59 | Mi cuenta en móvil: la pestaña Cuenta abre una pantalla con las secciones del perfil, y cada sección a todo el ancho con "Volver" | Usuario | Media     | 4      | ✓     |
| HU-60 | Mi información en móvil: cada dato debajo de su etiqueta y botones a todo el ancho | Usuario | Media     | 4      | ✓     |
| HU-61 | Mis direcciones en móvil: botón "Agregar dirección" a todo el ancho y botones de cada tarjeta siempre a la derecha | Usuario | Baja      | 4      | ✓     |
| HU-62 | Mis pedidos y detalle del pedido en móvil: tarjetas compactas, progreso legible, paginación en una fila y montos sin cortes | Usuario | Media     | 4      | ✓     |
| HU-63 | Datos del negocio (pie de página, Hoja de Reclamación y correo de avisos) editables desde el panel | Usuario | Media     | 4      | ✓     |
| HU-64 | Fotos del carrusel de inicio en Garage, administrables desde el panel (agregar, quitar y ordenar arrastrando) | Usuario | Media     | 4      | ✓     |

### Eventos Scrum

| Evento               | Fecha              |
| -------------------- | ------------------ |
| Sprint Planning      | 09/11/2026         |
| Daily Scrum          | Diario, 15 minutos |
| Sprint Review        | 04/12/2026         |
| Sprint Retrospective | 04/12/2026         |
