# Plan: HU-63 — Datos del negocio editables desde el panel

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Migración `V23__business_settings.sql`**: tabla de una sola fila `business_settings` (`id SMALLINT PRIMARY KEY DEFAULT 1 CHECK (id = 1)`), con `about VARCHAR(500)`, `legal_name VARCHAR(150)`, `ruc VARCHAR(11)`, `address VARCHAR(200)`, `phone VARCHAR(30)`, `hours VARCHAR(200)`, `complaints_email VARCHAR(254)`, todos opcionales, y `updated_at TIMESTAMPTZ` y `updated_by BIGINT REFERENCES users (id)`, nulos hasta el primer guardado. Inserta la fila con el texto actual de "Sobre nosotros".
- **Paquete nuevo `negocio`** (dominio compartido por la tienda, el panel y el Libro de Reclamaciones):
  - `BusinessSettings` (entidad) y `BusinessSettingsRepository`.
  - `BusinessSettingsService`:
    - `current()` devuelve los datos vigentes; mientras `updated_at` sea nulo, la razón social, el RUC, la dirección y el correo salen de `BusinessProperties` (`APP_BUSINESS_*`) y `ComplaintProperties.notifyEmail` (`APP_COMPLAINTS_EMAIL`).
    - `update(request, adminId)` guarda los siete campos, con vacío como `null`, y marca `updated_at` y `updated_by`.
  - `BusinessDetails` (record con los siete campos vigentes) es lo que devuelve el servicio.
  - `BusinessController`: `GET /api/business`, público, devuelve todo menos el correo del Libro de Reclamaciones (`BusinessInfoResponse`).
- **Paquete `admin`**: `AdminBusinessController` con `GET /api/admin/business` y `PUT /api/admin/business` (`BusinessSettingsRequest` → `AdminBusinessResponse`, con el correo). Protegido por `AdminAccessInterceptor` como el resto de `/api/admin/**`.
- **`BusinessSettingsRequest`**:
  - `legalName`, `ruc` y `address` con `@NotBlank`.
  - `ruc` con `@Pattern("\\d{11}")` y el mensaje "El RUC debe tener 11 dígitos.".
  - `complaintsEmail` con `@Email`.
  - Tamaños máximos iguales a los de la tabla y `strip()` de cada campo en el constructor.
- **`reclamos/ComplaintNotificationService`**: toma la razón social, el RUC, la dirección y el correo de aviso de `BusinessSettingsService.current()` en vez de `BusinessProperties` y `ComplaintProperties`. El mensaje de advertencia sin correo deja de nombrar la variable.
- **`BusinessProperties`** pasa de `common/config` a `negocio` y suma `complaintsEmail`: `APP_COMPLAINTS_EMAIL` se lee ahora como `app.business.complaints-email`, y `ComplaintProperties` pierde `notifyEmail` (así `negocio` no depende de `reclamos`). En `application.yml` las cuatro variables quedan bajo `app.business`, solo como valores iniciales.

## Frontend

- **`src/lib/business-api.ts`**: `getBusinessInfo()` contra `GET /business`.
- **Tests**: `tests/setup.ts` simula `@/lib/business-api` con datos vacíos, porque el pie de página aparece en muchas pantallas; los tests que lo necesitan cambian la respuesta.
- **`src/lib/use-business-info.ts`**: `useBusinessInfo()` con `@tanstack/react-query` (clave `['business']`, `staleTime` de 5 minutos). Si falla o mientras carga, devuelve el nombre y el "Sobre nosotros" por defecto, sin datos del negocio.
- **`src/lib/business-info.ts`**: deja de leer `VITE_BUSINESS_*`; conserva el tipo `BusinessInfo` y exporta `BUSINESS_NAME`, `DEFAULT_ABOUT` y `DEFAULT_BUSINESS_INFO` (antes `BUSINESS_INFO`), con el nombre comercial y el texto por defecto de "Sobre nosotros". Con `about` vacío se usa ese texto por defecto, porque la sección "Sobre nosotros" siempre se muestra.
- **`src/components/footer.tsx`** y **`src/features/reclamos/components/complaint-receipt.tsx`**: usan `useBusinessInfo()`. El pie de página conserva su prop `info` para los tests.
- **Panel**:
  - `admin-sections.ts`: sección `{ path: 'datos-del-negocio', label: 'Datos del negocio' }` al final de la lista, con su ícono (una tienda) en `admin-nav.tsx`.
  - `admin-business-api.ts` (`GET`/`PUT /admin/business`) y `use-admin-business.ts` (consulta y mutación; al guardar invalida `['business']` y `['admin', 'business']`).
  - `admin-business-page.tsx`: formulario con `react-hook-form` + `zod` (mismas reglas que el backend; los errores de campo del servidor se muestran en su campo), `Card`, `Input`, un `textarea` para "Sobre nosotros" con el estilo de `Input`, botón "Guardar" deshabilitado sin cambios y `Notification` de éxito en `NOTICE_POSITION`.
  - `router.tsx`: ruta `/admin/datos-del-negocio`.
- **`.env.example`** del frontend: se quitan las `VITE_BUSINESS_*`.
- **`AGENTS.md`**: la lista de paquetes del backend suma `reclamos` y `negocio`.

## Seguridad

- La ruta de administración queda bajo `/api/admin/**`, así que el interceptor exige rol administrador.
- El endpoint público no expone el correo del Libro de Reclamaciones.

## Decisiones

- **Respaldo en lectura en vez de copiar al arrancar**: mientras la fila no se haya guardado nunca, se leen las variables del backend en cada consulta. No hace falta un inicializador, y no se pisa lo que el administrador deje vacío a propósito después de guardar.
- **Una fila con `CHECK (id = 1)`** en vez de una tabla clave-valor: los campos son fijos y se validan juntos.
- **Sin Redis**: la tienda lo consulta una vez por visita y React Query lo guarda en memoria cinco minutos.
- **Paquete `negocio`** propio, porque lo usan la tienda, el panel y el Libro de Reclamaciones.

## Impacto en docs/

- `docs/diagrama-de-base-de-datos.md`: tabla `business_settings` (V23). La imagen se actualiza aparte.
- `docs/guia-de-despliegue.md`:
  - `APP_BUSINESS_*` y `APP_COMPLAINTS_EMAIL` pasan a ser solo valores iniciales.
  - Se quitan las `VITE_BUSINESS_*`.
  - Tras desplegar hay que cargar el teléfono y el horario desde el panel.
- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
