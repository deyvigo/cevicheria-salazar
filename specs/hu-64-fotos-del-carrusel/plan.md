# Plan: HU-64 — Fotos del carrusel de inicio administrables desde el panel

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Migración `V24__hero_slides.sql`**: tabla `hero_slides` (`id BIGSERIAL`, `small_path` y `large_path VARCHAR(255) NOT NULL`, `position INTEGER NOT NULL`, `created_at TIMESTAMPTZ NOT NULL DEFAULT now()`), con índice por `position`. Sin `UNIQUE` en la posición: el reordenamiento reescribe todas las posiciones en la misma transacción.
- **`catalogo/ImageStorage`**: `upload(data, type, folder)` para guardar con otro prefijo; las fotos del carrusel van en `hero/<uuid>.<ext>`. El `upload(data, type)` actual sigue usando `products/`.
- **Paquete `negocio`** (contenido de la tienda que administra el negocio, junto a los datos del negocio de HU-63):
  - `HeroSlide` (entidad) y `HeroSlideRepository` (`findAllByOrderByPositionAsc`).
  - `HeroSlideService`:
    - `list()` devuelve las fotos en orden, con las URL públicas (`ImageUrlResolver`).
    - `replace(request, smallFiles, largeFiles)` aplica la lista completa en una transacción: cada entrada es `{ id }` (foto que se conserva) o `{ file: n }` (foto nueva, con `small[n]` y `large[n]`). Valida de 1 a 8 entradas, que cada `id` exista y se use una vez, que cada archivo se use una vez y que haya tantos `small` como `large`; cada archivo hasta 5 MB y con formato detectado por su firma (`ImageType.detect`). Sube las nuevas, reescribe las posiciones y borra las filas quitadas. Los objetos de Garage siguen la misma regla que los platos: lo subido se borra si la transacción falla y lo quitado se borra solo tras el commit (se reutiliza `StorageCleanup`, que pasa de `AdminProductService` a `catalogo` como clase propia).
  - `HeroSlideController`: `GET /api/hero-slides`, público.

- **Paquete `admin`**: `AdminHeroSlideController` con `GET /api/admin/hero-slides` y `PUT /api/admin/hero-slides` (multipart: parte `data` con `{ slides: [...] }` y partes `small` y `large`). Protegido por `AdminAccessInterceptor`. Errores con `FieldInvalidException("slides", ...)`: "El carrusel debe tener entre 1 y 8 fotos.", "La lista de fotos no es válida." y "Solo JPG, PNG o WebP de hasta 5 MB.".
- **Fotos de ejemplo** (desarrollo y servidor de prueba, como las de los platos):
  - `git mv frontend/public/hero/*.webp seed-images/hero/`; los créditos de Unsplash pasan a `seed-images/CREDITS.md`.
  - El servicio `seed-images` (su `Dockerfile` y `docker-compose.dev.yml`) sincroniza `products/` y `hero/` bajo `seed-images/` en el bucket.
  - `db/dev/R__sample_hero_slides.sql` registra las 3 fotos (`seed-images/hero/hero-N-1200.webp` y `-2000.webp`) solo si `hero_slides` está vacía, para no pisar lo que se cambie desde el panel.
  - Producción no carga fotos de ejemplo: el carrusel empieza vacío.

## Frontend

- **`features/admin/optimize-image.ts`**: `optimizeImage(file, maxWidth = MAX_WIDTH)`; el carrusel la llama con 1200 y con 2000 por cada foto (sin agrandar las pequeñas, como hoy).
- **Inicio**:
  - `features/home/hero-api.ts` (`getHeroSlides()` → `{ id, smallUrl, largeUrl }[]`) y `use-hero-slides.ts` (react-query, clave `['hero-slides']`, `staleTime` de 5 minutos).
  - `home-hero.tsx` usa esas fotos en vez de `HERO_SLIDES`; mientras cargan o si falla, el hero queda con su fondo oscuro y el texto. `hero-slides.ts` se elimina y `HERO_INTERVAL_MS` pasa a `home-hero.tsx`.
- **Panel**:
  - Sección `{ path: 'carrusel', label: 'Carrusel de inicio' }` en `admin-sections.ts`, con ícono de fotos en `admin-nav.tsx`, y su ruta en `router.tsx`.
  - `admin-hero-api.ts` (`getAdminHeroSlides()` y `saveHeroSlides(items)`, que arma el `FormData` como `admin-product-api.ts`) y `use-admin-hero-slides.ts` (la mutación invalida `['hero-slides']` y guarda la respuesta en `['admin', 'hero-slides']`).
  - `admin-hero-page.tsx`: lista editable en estado local (`{ key, id?, previewUrl, small?, large? }`), inicializada con lo guardado.
    - Cuadrícula de fotos en proporción horizontal, con su número de posición, arrastrables y movibles con Alt y las flechas (mismo patrón que `product-images-field.tsx`), y un anuncio `aria-live` con la nueva posición.
    - "Quitar" deshabilitado cuando queda una sola foto. Sin fotos guardadas (producción recién desplegada) muestra "Aún no hay fotos en el carrusel".
    - "Agregar fotos" con `input type="file" multiple`; prepara las fotos de a una (memoria del celular), rechaza las ilegibles o de más de 20 MB con su nombre y avisa si alguna no cabe en el máximo de 8.
    - "Guardar" y "Descartar cambios" habilitados solo con cambios; al guardar muestra "Carrusel actualizado" y, si falla, conserva los cambios con el error.
- **Tests**: `tests/features/home/home-page.test.tsx` simula `hero-api`; nuevo `tests/features/admin/admin-hero-page.test.tsx`; `optimize-image` con el ancho como parámetro.

## Documentación

- `docs/diagrama-de-base-de-datos.md`: tabla `hero_slides` (V24); la imagen queda pendiente.
- `frontend/src/features/home/README.md`: las fotos se administran en el panel; las fotos de ejemplo y sus créditos están en `seed-images/`.
- `docs/guia-de-despliegue.md`: producción empieza sin fotos en el carrusel; el servidor de prueba las carga con `seed-images`.
- `AGENTS.md`: `seed-images/` también tiene las fotos del carrusel.
