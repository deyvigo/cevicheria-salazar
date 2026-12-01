# Plan: HU-47 — Optimizar las fotos de los platos al subirlas

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

Sin cambios. El servidor sigue aceptando JPEG, PNG y WebP de hasta 5 MB por imagen (`spring.servlet.multipart.max-file-size`), detecta el formato por el contenido (`ImageType.detect`) y guarda `products/<uuid>.<extensión>`. Una imagen convertida llega como WebP y se guarda como `products/<uuid>.webp` sin tocar el código.

## Frontend

### `src/features/admin/optimize-image.ts` (nuevo)

Función pura del navegador, sin React:

```ts
export const MAX_WIDTH = 1200;
export const QUALITY = 0.8;
export class UnreadableImageError extends Error {}
export async function optimizeImage(file: File): Promise<File>
```

1. **Abrir**: `createImageBitmap(file, { imageOrientation: 'from-image' })` aplica la orientación EXIF, así una foto vertical del celular no queda girada. Si falla, lanza `UnreadableImageError` (archivo dañado o que el navegador no puede leer).
2. **Medir**: si `bitmap.width > MAX_WIDTH`, el destino es `MAX_WIDTH × round(height * MAX_WIDTH / width)`; si no, el tamaño original.
3. **Dibujar**: un `<canvas>` del tamaño destino y `drawImage(bitmap, 0, 0, w, h)` con `imageSmoothingQuality = 'high'`. Se usa `HTMLCanvasElement` y no `OffscreenCanvas` porque Safari tardó más en soportar este último. Luego `bitmap.close()`.
4. **Codificar**: `canvas.toBlob(resolve, 'image/webp', QUALITY)`. Volver a codificar descarta los metadatos (GPS, cámara) y WebP conserva el canal alfa de los PNG.
5. **Elegir**: si el blob es `null`, su `type` no es `image/webp` (el navegador no sabe generar WebP y devuelve PNG) o no pesa menos que el original, devuelve el `file` original. Si no, devuelve `new File([blob], <nombre sin extensión>.webp, { type: 'image/webp' })`.
6. Cualquier error al dibujar o codificar (por ejemplo, falta de memoria) devuelve el original; solo el paso 1 rechaza.

### `src/features/admin/components/product-images-field.tsx`

- `MAX_SOURCE_BYTES = 20 MB` para el archivo elegido y `MAX_UPLOAD_BYTES = 5 MB` para lo que se sube (igual que el servidor).
- `addFiles` pasa a ser asíncrona:
  1. Filtra por tipo (`ACCEPTED`) y `MAX_SOURCE_BYTES`; recorta a los lugares libres (`MAX_IMAGES - value.length`).
  2. Marca `preparing = true` y avisa al formulario con la prop nueva `onPreparingChange(true)`.
  3. Convierte **de una en una** (`for … of` con `await`), para no tener varias fotos de 8000 × 6000 en memoria a la vez y conservar el orden elegido.
  4. `UnreadableImageError` → rechazo de formato. Resultado de más de `MAX_UPLOAD_BYTES` (una original que no se pudo convertir) → rechazo de peso.
  5. Al terminar, agrega las aceptadas con `onChange([...current, ...added])`, crea sus vistas previas con `URL.createObjectURL` del archivo **convertido**, marca `preparing = false` y avisa con `onPreparingChange(false)`.
- Mensajes bajo el área (prioridad: el error del servidor, luego el de la selección):
  - Formato, peso de origen o archivo dañado: "Solo JPG, PNG o WebP de hasta 20 MB."
  - Original sin convertir de más de 5 MB: "No pudimos optimizar una imagen; elige una de hasta 5 MB."
- Mientras `preparing`: texto "Preparando imágenes…" en lugar del contador ("2 de 5") y "Agregar imágenes" deshabilitado. Reordenar y quitar las ya agregadas sigue permitido.
- Si el componente se desmonta durante la conversión (se cerró el diálogo), un `ref` de montaje evita llamar a `onChange`/`setState` y revoca las URL creadas; los resultados se descartan sin errores.
- `value` puede cambiar mientras se convierte (el administrador quita una imagen). Por eso al terminar se agrega sobre el valor más reciente (`valueRef.current`) y se vuelve a recortar a `MAX_IMAGES`.

### `src/features/admin/components/product-dialog.tsx`

- Estado `preparingImages` alimentado por `onPreparingChange`.
- "Guardar" se deshabilita también mientras `preparingImages` es `true`.

### Componentes del design system

Ninguno nuevo: se reutilizan `Button` y los estilos de texto que ya usa el campo (`text-body-sm text-ink-muted` para el estado y `text-error-text` para los errores).

## Seguridad

- La validación real sigue en el servidor: tipo por contenido y 5 MB por imagen. La conversión en el navegador es una optimización y no reemplaza esa validación, porque el cliente puede saltársela.
- Volver a codificar quita los metadatos EXIF, incluida la ubicación GPS de la cámara, que hoy quedan publicados con la foto.

## Decisiones

- **Convertir al agregar y no al guardar**: un archivo dañado se rechaza en el momento y bajo el campo, la vista previa es la imagen que se sube y `buildForm`/las mutaciones no cambian.
- **Rechazar solo si no se puede abrir**: si el navegador abre la foto pero no genera WebP, se usa la original y el servidor la valida como hoy.
- **Sin librerías**: `createImageBitmap` y `canvas.toBlob` cubren la conversión en los navegadores actuales; no se agrega una dependencia ni un Web Worker. Convertir de una en una basta para el máximo de 5 fotos.
- **Pruebas**: jsdom no implementa `createImageBitmap` ni la codificación de `canvas`. `optimize-image.ts` se prueba con dobles de esas APIs, y el campo y el diálogo simulan el módulo con `vi.mock`. La conversión real (tamaño, orientación, transparencia, metadatos) se verifica a mano en el navegador.

## Impacto en docs/

- `specs/hu-29-gestion-platos/spec.md`: el criterio del límite (5 MB en el formulario) queda reemplazado por HU-47; agregar una nota que lo indique.
- Ningún diagrama cambia: no hay endpoints, tablas ni servicios nuevos.
