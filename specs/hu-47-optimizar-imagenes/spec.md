# Spec: HU-47 — Optimizar las fotos de los platos al subirlas

**Épica**: [E6. Panel de administración](../../docs/epicas.md#e6)
**Estado**: Hecha

## Objetivo

Que las fotos que el Administrador sube a los platos se guarden livianas (formato WebP y un tamaño adecuado para la tienda) sin que tenga que prepararlas antes, para que el catálogo cargue rápido, sobre todo en celulares.

## Actor(es)

Administrador.

## Contexto (qué ya existe y qué falta)

- HU-29 permite subir de 1 a 5 imágenes por plato, en JPEG, PNG o WebP y de hasta 5 MB cada una. Rechaza el resto con "Solo JPG, PNG o WebP de hasta 5 MB.".
- Hoy la imagen se guarda tal cual llega: una foto de celular de 4 MB en JPEG se sirve con ese peso en el catálogo y en el detalle del plato.
- El servidor detecta el formato por el contenido del archivo y guarda la imagen como `products/<uuid>.<extensión>`; no convierte ni redimensiona.
- Las fotos de ejemplo de desarrollo (`seed-images/products/`) ya están en WebP a 1200 px de ancho, con un peso de unos 100 KB.

## Criterios de aceptación

- **Dado** que agrego a un plato una foto JPEG, PNG o WebP de hasta 20 MB, **cuando** la elijo, **entonces** se convierte a WebP en el navegador, la vista previa muestra la imagen convertida y, al guardar, se sube esa imagen.
- **Dado** una foto más ancha que 1200 px, **cuando** se convierte, **entonces** queda de 1200 px de ancho y conserva la proporción; una foto más angosta conserva su tamaño.
- **Dado** una foto tomada con el celular en vertical, **cuando** se convierte, **entonces** se ve con la orientación correcta (no girada).
- **Dado** una foto con metadatos (por ejemplo, la ubicación GPS de la cámara), **cuando** se convierte, **entonces** la imagen guardada no los conserva.
- **Dado** un PNG con fondo transparente, **cuando** se convierte, **entonces** conserva la transparencia.
- **Dado** que la conversión no reduce el peso (la imagen original ya era más liviana), **cuando** se sube, **entonces** se guarda la original.
- **Dado** un navegador que no puede generar WebP, o una conversión que falla, **cuando** agrego la foto, **entonces** se usa la imagen original como hoy y el guardado no falla.
- **Dado** que no se pudo convertir una foto de más de 5 MB, **cuando** la agrego, **entonces** se rechaza con "No pudimos optimizar una imagen; elige una de hasta 5 MB." y el resto de la selección se conserva.
- **Dado** un archivo que no es JPEG, PNG o WebP, o que pesa más de 20 MB, **cuando** lo elijo, **entonces** se rechaza con "Solo JPG, PNG o WebP de hasta 20 MB." y el resto de la selección se conserva.
- **Dado** que la conversión de las fotos elegidas tarda, **cuando** las agrego, **entonces** el área de imágenes muestra "Preparando imágenes…", "Agregar imágenes" y "Guardar" quedan deshabilitados hasta que termine, y las fotos aparecen en el orden en que las elegí.
- **Dado** un plato guardado con fotos convertidas, **cuando** lo veo en la tienda, **entonces** sus imágenes se sirven como WebP (`products/<uuid>.webp`).

## Casos borde

- Un archivo que dice ser imagen pero no se puede decodificar: se rechaza en el formulario con el mensaje de formato ("Solo JPG, PNG o WebP de hasta 20 MB.") y no se agrega.
- Fotos muy grandes en píxeles (por ejemplo, 8000 × 6000) en un celular con poca memoria: las fotos se convierten de una en una para no agotar la memoria. Si el navegador abre la foto pero no logra generar la versión WebP, se usa la original (criterio de respaldo); si ni siquiera puede abrirla, se rechaza como un archivo dañado.
- Las imágenes que el plato ya tenía antes de editarlo no se vuelven a convertir ni a subir.
- Si cierro el diálogo mientras se preparan las fotos, la conversión en curso se descarta sin errores.

## Fuera de alcance

- Convertir las imágenes que ya están guardadas en el almacenamiento antes de esta historia.
- Generar varios tamaños de cada foto (miniatura, detalle) o servir formatos distintos según el navegador.
- Recortar o editar la foto en el panel.
- Cambiar la validación del servidor: sigue aceptando JPEG, PNG y WebP.

## Decisiones de la clarificación

- **Dónde se convierte**: en el navegador, al agregar la foto (no al guardar). Así un archivo dañado se rechaza en el momento, la vista previa es lo que se sube, la subida es más rápida desde el celular y la imagen del backend no necesita librerías nativas de WebP.
- **Peso máximo**: el formulario acepta archivos de hasta 20 MB porque se reducen antes de enviarse; el servidor mantiene su límite de 5 MB por imagen.
- **Ancho y calidad**: 1200 px de ancho máximo y calidad 0.8, igual que las fotos de ejemplo de desarrollo.
- **Aviso al administrador**: ninguno; la conversión solo se nota en el peso.

## Preguntas abiertas

Ninguna.
