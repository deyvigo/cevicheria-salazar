# Tareas: HU-47 — Optimizar las fotos de los platos al subirlas

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

## Conversión

- [x] Crear `src/features/admin/optimize-image.ts` (`optimizeImage`, `UnreadableImageError`, `MAX_WIDTH`, `QUALITY`) — cubre: conversión a WebP, ancho máximo de 1200 px con la proporción, orientación, respaldo con la original, original más liviana, archivo dañado — verificación: `tests/features/admin/optimize-image.test.ts` con dobles de `createImageBitmap` y `HTMLCanvasElement.prototype.toBlob`/`getContext`:
  - una imagen de 3000 × 2000 se dibuja a 1200 × 800 y devuelve un `File` `image/webp` con nombre `.webp`;
  - una de 800 × 600 conserva su tamaño;
  - `createImageBitmap` se llama con `imageOrientation: 'from-image'`;
  - `toBlob` devuelve `null`, devuelve un `image/png` o un blob más pesado que el original → devuelve el original;
  - un error al dibujar → devuelve el original;
  - `createImageBitmap` rechaza → lanza `UnreadableImageError`.

## Formulario

- [x] Hacer asíncrona la selección en `product-images-field.tsx`: límite de origen de 20 MB, conversión de una en una con `optimizeImage`, vista previa del archivo convertido, rechazo de archivos dañados y de originales sin convertir de más de 5 MB, estado "Preparando imágenes…" con "Agregar imágenes" deshabilitado, prop `onPreparingChange` y descarte al desmontar — cubre: conversión al agregar, mensajes de rechazo, preparación y orden, cierre del diálogo durante la conversión — verificación: `tests/features/admin/components/product-images-field.test.tsx` con `vi.mock('@/features/admin/optimize-image')`:
  - las fotos aparecen en el orden elegido aunque la conversión de la primera tarde más;
  - el archivo agregado es el convertido;
  - un archivo de 21 MB o un `.gif` muestra "Solo JPG, PNG o WebP de hasta 20 MB." y el resto se agrega;
  - `UnreadableImageError` muestra el mismo mensaje;
  - un original de 6 MB devuelto sin convertir muestra "No pudimos optimizar una imagen; elige una de hasta 5 MB.";
  - durante la conversión se ve "Preparando imágenes…", el botón está deshabilitado y `onPreparingChange` recibe `true` y luego `false`;
  - desmontar a mitad no llama a `onChange` ni deja advertencias de React;
  - se actualizan los tests existentes que esperaban el límite de 5 MB.
- [x] Deshabilitar "Guardar" en `product-dialog.tsx` mientras se preparan las imágenes — cubre: "Guardar" deshabilitado durante la conversión — verificación: `tests/features/admin/components/product-dialog.test.tsx` — con una conversión pendiente, "Guardar" está deshabilitado; al resolverse se habilita y el `FormData` enviado lleva el archivo convertido.

## Documentación

- [x] Agregar en `specs/hu-29-gestion-platos/spec.md` la nota de que el límite del formulario y la conversión los define HU-47 — cubre: sin contradicciones entre specs — verificación: revisión.

## Verificación cruzada

- [x] Prueba en navegador (`./scripts/dev.sh`, `/admin/platos`), en Chrome y Safari o Firefox:
  - una foto de celular vertical de varios MB queda en WebP, de 1200 px de ancho, sin girar, y pesa mucho menos (pestaña Red o `curl -I` a la URL de la imagen);
  - un PNG transparente conserva la transparencia;
  - la imagen descargada no tiene metadatos GPS (`exiftool` o similar);
  - en la tienda la imagen se sirve como `products/<uuid>.webp`.
  — cubre: criterios que jsdom no puede comprobar (tamaño real, orientación, transparencia, metadatos, URL en la tienda).
  Avance: la conversión real ya se comprobó en Chromium (Brave sin interfaz) con `optimize-image.ts` empaquetado: una foto de 4000 × 3000 con orientación EXIF 6 y GPS quedó en WebP de 1200 × 1600, bien girada y sin EXIF (884 KB → 17 KB); un PNG transparente conservó el canal alfa; una de 400 × 300 conservó su tamaño; un JPEG dañado lanzó `UnreadableImageError`. En la app, con la misma foto de celular vertical: en Brave quedó `products/<uuid>.webp` de 1200 × 1600, derecha y sin EXIF ni GPS (290 KB); en Safari, también WebP de 1200 × 1600, derecha y sin EXIF (367 KB). Una foto de 480 × 640 ya comprimida (54 KB) se guardó como `.jpg` porque su versión WebP pesaba 64 KB, como define el criterio de la original más liviana.
- [x] Antes de commitear: `pnpm test --run`, `pnpm build` y `pnpm lint` (el backend no cambia, pero se corren `./mvnw test` y `./mvnw test -Dtest='*IT'` según el flujo).
- [x] Recorrer cada criterio de aceptación de `spec.md` contra la implementación final y marcar la spec como **Hecha**.
