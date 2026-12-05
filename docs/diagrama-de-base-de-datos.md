# Diagrama de base de datos — App e-commerce Salazar SAC

![Diagrama de base de datos](images/database-diagram.png)

## Descripción

El diagrama es el modelo entidad-relación (ER) que se persiste en el contenedor **PostgreSQL** del [diagrama de despliegue](diagrama-de-despliegue.md) y que implementa la capa de **Repositorios (Spring Data JPA)** del [diagrama de arquitectura](diagrama-de-arquitectura.md). Corresponde a la historia técnica **HT-06** de la épica [E0. Fundamentos del proyecto](epicas.md#e0).

Por ahora modela el dominio de **autenticación y registro** (épica [E1](epicas.md#e1)) y el **catálogo** (épica [E2](epicas.md#e2), HU-07) y las **direcciones de entrega** del perfil (épica [E5](epicas.md#e5), HU-24); los **pedidos y pagos** (épica [E4](epicas.md#e4), HU-19) se agregan en la migración `V10__orders.sql` y la etapa de entrega (HU-25) en `V12__order_delivery_status.sql`; la marca del correo de confirmación (HU-21) en `V13__order_confirmation_sent.sql`; la tabla de pedidos del panel (HU-32) solo agrega un índice, en `V14__admin_orders_indexes.sql`; el flujo completo de estados de entrega, el motivo y el reembolso pendiente (HU-26) en `V15__order_delivery_flow.sql`; el reporte de ventas del panel (HU-34) solo agrega un índice parcial sobre `paid_at` de los pedidos `PAGADO`, en `V18__sales_report_indexes.sql`; los cupones de descuento (HU-42) en `V20__coupons.sql`; el Libro de Reclamaciones (HU-51) en `V21__complaints.sql`, la respuesta a cada hoja desde el panel (HU-52) en `V22__complaint_responses.sql` los datos del negocio editables desde el panel (HU-63, épica [E6](epicas.md#e6)) en `V23__business_settings.sql` y las fotos del carrusel de inicio (HU-64) en `V24__hero_slides.sql`. El carrito no se persiste en la base de datos: vive en el navegador.

### Tablas

- **users**: cuenta de cada persona que usa el sistema, sea Cliente o Administrador.
  - `email`, `password_hash`: credenciales para el login tradicional (HU-01, HU-02).
  - `google_id`: identificador devuelto por Google OAuth2 cuando el usuario se registra/inicia sesión con Google en lugar de contraseña (HU-06).
  - `first_name`, `last_name`, `phone`: datos solicitados al registrarse (HU-01) y editables luego desde el perfil (HU-23).
  - `role` (`user_role`): distingue Cliente de Administrador, para que el panel de administración exija este rol al iniciar sesión (HU-28). El primer administrador lo crea el backend al arrancar si no existe ninguno, con datos de configuración (HT-11).
  - `email_verified`: soporta la validación del correo en el registro (HU-01).
  - `is_active`: permite desactivar una cuenta sin eliminar su historial de pedidos.
  - `created_at`, `updated_at`: trazabilidad estándar de auditoría.

- **refresh_tokens**: sesiones activas de un usuario, una fila por dispositivo/sesión.
  - `user_id`: referencia a `users`, quién es dueño de la sesión.
  - `token_hash`: valor del refresh token almacenado de forma segura (hash, no en texto plano), usado para renovar el JWT sin pedir credenciales de nuevo (HU-04, "mantener mi sesión iniciada").
  - `user_agent`: identifica el dispositivo/navegador de la sesión, útil si el cliente usa varios dispositivos.
  - `expires_at`: vencimiento natural de la sesión.
  - `revoked_at`: se marca al cerrar sesión manualmente (HU-05), invalidando el token aunque no haya expirado aún — clave para proteger la cuenta en un dispositivo compartido.

- **password_reset_tokens**: solicitudes de recuperación de contraseña (HU-03).
  - `user_id`: a quién pertenece la solicitud.
  - `token_hash`: token de un solo uso enviado por correo (vía el servidor SMTP del diagrama de despliegue) para autorizar el cambio de contraseña.
  - `expires_at`: ventana de validez del enlace de recuperación, por seguridad.
  - `used_at`: marca cuándo se consumió el token, para impedir que se reutilice.

- **categories**: agrupa los platos de la carta (HU-07).
  - `name`: nombre visible (único sin distinguir mayúsculas).
  - `slug`: identificador único para la URL del frontend (`/menu/ceviches`). El administrador puede editarlo (HU-31); renombrar la categoría no lo cambia, y el `slug` que tenía antes deja de resolver (sin redirección).

- **products**: platos que se muestran en el catálogo (HU-07).
  - `name`, `description`, `price`: datos que ve el cliente (`price` en soles con dos decimales).
  - `category_id`: referencia a `categories`; un plato pertenece a una sola categoría.
  - `rating`: calificación promedio de 0.0 a 5.0 (un decimal); `NULL` si aún no tiene. Desde HU-41 se recalcula como el promedio de `product_reviews` cada vez que se crea, edita o elimina una reseña.
  - `is_active`: un plato inactivo no aparece en el catálogo.
  - `is_available`: si el plato se puede pedir hoy (por defecto `true`). Un plato agotado sigue visible en el catálogo y su detalle lo indica (HU-10); el administrador lo cambia en HU-30.
  - `stock`: unidades que se pueden pedir hoy (entero mayor o igual que 0, por defecto 0). Un plato se puede pedir solo si `is_available` es `true` y `stock > 0`; la cantidad máxima en el carrito es el stock (HU-12). El administrador lo cambia en HU-29/HU-30 y el checkout lo descontará.
  - `created_at`: fecha de creación.
  - `deleted_at`: borrado lógico (soft delete, HU-29). Un plato eliminado deja de aparecer en la tienda y en el panel, pero la fila y sus imágenes se conservan para los pedidos históricos; las consultas filtran `deleted_at IS NULL`. Sigue referenciando su categoría, así que cuenta para impedir eliminarla (HU-31).

- **product_reviews**: reseñas de los platos (HU-41, migración `V17__product_reviews.sql`).
  - `product_id`: plato reseñado. `user_id`: autor; pasa a `NULL` si se elimina la cuenta y la reseña se muestra como "Cliente". `UNIQUE (product_id, user_id)`: una reseña por cliente y plato.
  - `rating`: entero de 1 a 5, obligatorio. `comment`: texto opcional de hasta 500 caracteres.
  - `created_at` y `updated_at`: la reseña se marca como "editada" cuando `updated_at` es posterior a `created_at`. Índice `(product_id, created_at DESC, id DESC)` para la lista del detalle del plato.
  - Solo puede reseñar quien tiene un pedido `ENTREGADO` con el plato (`order_items.product_id`); la regla se valida en el servicio, no en la base.

- **product_images**: imágenes de un plato, guardadas en el almacenamiento de objetos S3 (Garage; HU-07, HU-08).
  - `product_id`: plato al que pertenece; se borran en cascada con el plato.
  - `path`: clave del objeto dentro del bucket de imágenes (`products/{uuid}.{ext}`, generada por el backend al subirla en HU-29), no la URL completa (la URL pública la arma el backend).
  - `position`: orden dentro del plato; la de menor posición es la imagen principal.
  - `created_at`: fecha en que se registró la imagen.

- **addresses**: direcciones de entrega guardadas por un cliente (HU-24).
  - `user_id`: referencia a `users`, dueño de la dirección. Sin borrado en cascada: las cuentas se desactivan, no se borran, y los pedidos seguirán referenciando la dirección.
  - `label`: nombre que el cliente da a la dirección ("Casa", "Trabajo"), hasta 40 caracteres.
  - `address`, `reference`: dirección escrita (hasta 200 caracteres) y referencia opcional para el repartidor.
  - `latitude`, `longitude`: coordenadas fijadas en el mapa (`NUMERIC(9,6)`, ~0.1 m); el punto por defecto es el Centro de Lima.
  - `deleted_at`: borrado lógico (soft delete). Una dirección eliminada deja de ser visible para el cliente pero la fila se conserva; las consultas filtran `deleted_at IS NULL`. El cliente puede tener hasta 10 direcciones activas.
  - `created_at`, `updated_at`: trazabilidad estándar.

- **delivery_zones**: zonas de precio del delivery que el administrador dibuja sobre un mapa (HU-37).
  - `name`: nombre de la zona, hasta 60 caracteres, único sin distinguir mayúsculas (`uq_delivery_zones_name_lower`).
  - `price`: tarifa de delivery en soles (`NUMERIC(4,2)`, mayor que 0 y hasta 99.99).
  - `color`: id del color de la paleta del design system con que se dibuja la zona (`celeste`, `naranja`, `lima`, `aji`, `coral`, `grafito`).
  - `area`: polígono de la zona (`geometry(Polygon, 4326)` de PostGIS, latitud/longitud WGS 84) con índice GIST; un `CHECK (ST_IsValid(area))` impide polígonos con lados cruzados. Las zonas pueden superponerse.
  - `active`: si la zona se usa para cobrar el delivery (por defecto `true`). Una zona inactiva conserva su dibujo y tarifa.
  - `created_at`, `updated_at`: trazabilidad estándar. Eliminar una zona borra la fila (todavía nada la referencia).
  - En desarrollo se cargan zonas de ejemplo (`db/dev/R__sample_delivery_zones.sql`: San Juan de Miraflores y Villa El Salvador), idempotentes por nombre, así que las que se editen desde el panel no se sobrescriben.

- **orders**: pedido de un cliente (HU-19 y HU-20; confirmación por pantalla y por correo en HU-21).
  - `code`: código de pedido legible (`SAL-001042`), único y correlativo; sale de la secuencia `order_code_seq`.
  - `delivery_code`: 4 dígitos aleatorios que el cliente le dice al repartidor (o en tienda, con Recojo) para confirmar la entrega. Se guarda en claro, a diferencia de los tokens, porque hay que poder mostrárselo otra vez; la API solo lo devuelve al dueño con el pedido confirmado (`PAGADO` o `PENDIENTE_COBRO`).
  - `user_id`: cliente dueño; sin cascada.
  - `status`: `PENDIENTE_PAGO` (pago en línea sin completar), `PENDIENTE_COBRO` (contraentrega confirmada, se paga al recibir; no vence), `PAGADO` o `CANCELADO`. `payment_method`: `ONLINE` o `CONTRAENTREGA`. `delivery_type`: `ENTREGA` o `RECOJO`.
  - `delivery_status`: etapa de la entrega (HU-26), `PENDIENTE` (valor inicial), `CONFIRMADO`, `EN_PREPARACION`, `LISTO_PARA_RECOGER` (solo Recojo), `LISTO_PARA_ENVIO` y `EN_CAMINO` (solo Entrega), `ENTREGADO`, y los finales negativos `RECHAZADO`, `CANCELADO` y `FALLIDO`. Es independiente de `status`, que solo describe el pago; el historial del cliente lista los pedidos comprados (`PAGADO` o `PENDIENTE_COBRO`) ordenados por su fecha de compra (`created_at` en la contraentrega y `COALESCE(paid_at, created_at)` en el pago en línea, ya que la contraentrega se paga al entregarse y esa fecha no debe mover el pedido), con un índice parcial para ese orden. El panel de administración (HU-32, HU-33) lista los mismos pedidos comprados de todos los clientes con el mismo orden por defecto (índice parcial `idx_orders_admin_purchased`, sin `user_id`) y mueve `delivery_status` por la ruta de su tipo (el cliente solo puede cancelar en `PENDIENTE`).
  - `delivery_reason`: motivo de `RECHAZADO`, `CANCELADO` o `FALLIDO` (máx. 200 caracteres); `delivery_updated_at`: último cambio de estado de entrega.
  - `refund_status` (`PENDIENTE` o `REEMBOLSADO`) y `refunded_at`: un pedido pagado en línea que termina `RECHAZADO` o `CANCELADO` queda con reembolso pendiente hasta que el administrador lo marca hecho (el reembolso se hace a mano en Mercado Pago); el stock se repone al rechazar o cancelar.
  - `address_id` y la copia `address_label`, `address_text`, `address_reference`, `address_latitude`, `address_longitude`, `delivery_zone_name`: la dirección y la zona al momento de comprar; solo con Entrega (`CHECK`). La copia evita que editar o eliminar la dirección altere el pedido.
  - `subtotal`, `discount`, `delivery_price`, `total` (`NUMERIC(10,2)`): importes calculados en el servidor, nunca recibidos del cliente. `total = subtotal - discount + delivery_price`.
  - `coupon_id` y la copia `coupon_code`: el cupón aplicado (HU-42), ambos nulos o ambos con valor (`CHECK`). La copia mantiene el código visible aunque el cupón cambie.
  - `collection_method` (`EFECTIVO` o `YAPE`) y `cash_amount`: solo con contraentrega (`CHECK`); el monto, opcional y solo con efectivo, es con cuánto pagará el cliente y nunca es menor al total. El vuelto no se guarda: se calcula como `cash_amount - total`.
  - `contact_phone`: teléfono de contacto elegido en el paso Entrega (9 dígitos que empiezan con 9); opcional, nulo en los pedidos anteriores a este campo.
  - `expires_at`: plazo para pagar (30 minutos); vacío en la contraentrega. `created_at` es la fecha de compra y `paid_at` la de pago (la aprobación de Mercado Pago; vacía en la contraentrega hasta que se entrega: entonces `status` pasa de `PENDIENTE_COBRO` a `PAGADO` y `paid_at` guarda el momento del cobro). `cancelled_at` y `cancel_reason` (`REEMPLAZADO`, `VENCIDO`, `ERROR_PASARELA`).
  - `confirmation_sent_at`: se marca de forma atómica cuando se reclama el envío del correo de confirmación (HU-21), de modo que un pedido nunca lo envía dos veces. Los pedidos anteriores a HU-21 quedan vacíos y no reciben correo.
  - `preference_id`, `init_point`: la preferencia de Mercado Pago y la URL de pago, para depurar.

- **complaints**: hojas del Libro de Reclamaciones (HU-51, migración `V21__complaints.sql`). La hoja no se edita ni se borra (se conserva dos años); solo cambia al ser respondida desde el panel (HU-52, migración `V22__complaint_responses.sql`).
  - `code`: número correlativo `HR-<año>-<6 dígitos>`, único; sale de `complaint_counters (year, last_number)`, que se incrementa de forma atómica (`INSERT ... ON CONFLICT DO UPDATE ... RETURNING`).
  - `submission_id`: UUID único generado por el navegador; un reenvío con el mismo valor devuelve la hoja ya guardada en vez de crear otra.
  - `type` (`RECLAMO` o `QUEJA`), datos del consumidor (nombres, documento, teléfono, `email`), `is_minor` con `guardian_name` y `guardian_document_number` (obligatorios si es menor, `CHECK`), `order_code` (texto libre, sin clave foránea), `good_description`, `claimed_amount`, `detail` y `request`.
  - `user_id`: opcional, la cuenta con la que se envió la hoja; es solo referencia.
  - `status` (`PENDIENTE` o `RESPONDIDA`), `response` (hasta 3000 caracteres), `responded_at` y `responded_by` (administrador): se llenan juntos al responder (`CHECK`), una sola vez. El plazo de 15 días hábiles no se guarda: se calcula desde `created_at`.

- **business_settings**: datos del negocio que muestran el pie de página de la tienda y la Hoja de Reclamación, editables desde el panel (HU-63, migración `V23__business_settings.sql`). Tiene una sola fila (`id = 1`, `CHECK`), creada por la migración con el texto inicial de "Sobre nosotros".
  - `about`, `legal_name`, `ruc` (11 dígitos), `address`, `phone`, `hours` y `complaints_email` (correo que recibe el aviso de cada hoja del Libro de Reclamaciones): todos opcionales en la tabla. El panel exige razón social, RUC y dirección.
  - `updated_at` y `updated_by` (administrador): nulos hasta el primer guardado. Mientras sean nulos, la API toma la razón social, el RUC, la dirección y el correo de las variables `APP_BUSINESS_*` y `APP_COMPLAINTS_EMAIL`; después, solo de la tabla.

- **hero_slides**: fotos del carrusel de la página de inicio, administradas desde el panel (HU-64, migración `V24__hero_slides.sql`). Entre 1 y 8 filas (lo controla la API, no la tabla).
  - `small_path` y `large_path`: claves en el bucket de Garage (`hero/<uuid>.webp`) de la misma foto en 1200 y 2000 px de ancho, nunca URL completas.
  - `position`: orden en el carrusel, desde 0. Sin `UNIQUE`, porque guardar el carrusel reescribe todas las posiciones en una sola transacción.
  - En desarrollo y en el servidor de prueba, `db/dev/R__sample_hero_slides.sql` registra 3 fotos de ejemplo (`seed-images/hero/...`) si la tabla está vacía; en producción empieza vacía.

- **coupons**: códigos de descuento (HU-42, migración `V20__coupons.sql`).
  - `code`: único y guardado ya en mayúsculas y sin espacios (`CHECK`); el cliente puede escribirlo de cualquier forma.
  - `discount_type` (`PERCENTAGE` o `FIXED`) y `discount_value`: porcentaje (hasta 100) sobre el subtotal de los platos, o monto fijo en soles. El descuento nunca supera el subtotal ni toca el delivery.
  - `min_subtotal`, `starts_at`, `ends_at`, `max_uses`, `max_uses_per_customer`: condiciones opcionales; `is_active` desactiva el cupón sin borrarlo.
  - Los usos no se guardan en un contador: son los pedidos con ese `coupon_id` en estado `PENDIENTE_PAGO`, `PENDIENTE_COBRO` o `PAGADO` (índice parcial `idx_orders_coupon_usage`). Un pago en línea vencido o reemplazado pasa a `CANCELADO` y libera su uso; un pedido comprado que luego se rechaza o cancela conserva su estado de pago y su uso.
  - En desarrollo se cargan cupones de ejemplo (`db/dev/R__sample_coupons.sql`); el Administrador los gestiona desde la sección Cupones del panel (HU-43), que fija el código en cuanto un pedido lo referencia y solo elimina cupones sin pedidos. El panel trabaja con días de Lima: `starts_at` es las 00:00 del día de inicio y `ends_at` las 00:00 del día siguiente al de fin.

- **order_items**: platos de un pedido, con copia de `product_name`, `unit_price`, `quantity` y `line_total`, de modo que cambiar el catálogo no altera pedidos pasados. Se borran en cascada con el pedido; `product_id` referencia `products` sin cascada.

- **payments**: intentos de pago registrados por el webhook de Mercado Pago.
  - `order_id`, `provider` (`MERCADOPAGO`) y `provider_payment_id`, con restricción única `(provider, provider_payment_id)`: hace idempotente el procesamiento de avisos repetidos.
  - `status` y `status_detail`: lo que informa el proveedor (`approved`, `rejected`, ...). `amount`.
  - `needs_review`: se marca cuando un pago aprobado no cuadra con el pedido (importe distinto, pedido ya vencido o pago doble) y requiere revisión manual.

### Relaciones

- `users (1) — (N) refresh_tokens`: un usuario puede tener varias sesiones/dispositivos activos a la vez.
- `users (1) — (N) password_reset_tokens`: un usuario puede generar varias solicitudes de recuperación a lo largo del tiempo (por ejemplo, si no completa una anterior).
- `users (1) — (N) addresses`: un cliente guarda varias direcciones de entrega.
- `categories (1) — (N) products`: una categoría agrupa varios platos; cada plato pertenece a una sola categoría.
- `products (1) — (N) product_reviews` y `users (1) — (N) product_reviews`: un plato tiene muchas reseñas y un cliente deja a lo más una por plato.
- `products (1) — (N) product_images`: un plato tiene una o más imágenes; la de menor `position` es la principal.
- `users (1) — (N) orders`: un cliente hace varios pedidos.
- `orders (1) — (N) order_items`: un pedido tiene uno o más platos.
- `products (1) — (N) order_items`: un plato aparece en muchos pedidos.
- `addresses (1) — (N) orders`: una dirección puede usarse en varios pedidos (opcional: el Recojo no tiene dirección).
- `orders (1) — (N) payments`: un pedido puede tener varios intentos de pago.
- `coupons (1) — (N) orders`: un cupón se usa en varios pedidos (opcional: un pedido tiene a lo más un cupón).

La búsqueda de platos por nombre (HU-09) usa la extensión `unaccent` de PostgreSQL (migración `V4__product_search.sql`) para no distinguir tildes; no agrega tablas ni columnas.

Las zonas de delivery (HU-37) usan la extensión **PostGIS** (migración `V8__postgis.sql`), por lo que la base corre sobre una imagen de PostgreSQL con PostGIS (`docker/postgres/Dockerfile`).
