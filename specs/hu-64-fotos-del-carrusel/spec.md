# Spec: HU-64 — Fotos del carrusel de inicio administrables desde el panel

**Épica**: [E6. Panel de administración](../../docs/epicas.md#e6)
**Estado**: Hecha

## Objetivo

Que las fotos del carrusel de la página de inicio se guarden en Garage, como las de los platos, y que el administrador pueda agregar, quitar y ordenar esas fotos (arrastrándolas) desde una sección del panel, sin tocar el código ni volver a desplegar.

## Actor(es)

Administrador (gestiona las fotos). Visitante y Cliente (ven el carrusel en `/`).

## Contexto (qué ya existe y qué falta)

- El hero de inicio (HU-45) muestra un carrusel de 3 fotos fijas en `frontend/public/hero/`, cada una en dos anchos (`hero-N-1200.webp` y `hero-N-2000.webp`) que el navegador elige con `srcset`. El orden está fijo en `hero-slides.ts`; cambiar una foto exige editar el repositorio y volver a desplegar el frontend.
- Las fotos son de Unsplash (créditos en `frontend/src/features/home/README.md`) y son decorativas (`alt=""`): el título y el enlace a la carta van fijos encima.
- Las fotos de los platos ya viven en Garage (HT-10): el backend las sube con el SDK de S3 y guarda la clave del objeto. El navegador las convierte a WebP de hasta 1200 px antes de subirlas (HU-47), y el formulario del plato ya permite ordenarlas arrastrando o con Alt y las flechas (HU-29).
- El servicio `seed-images` sube a Garage las fotos de ejemplo de `seed-images/products/`, pero solo en desarrollo y en el servidor de prueba (`docker-compose.demo.yml`), no en producción.

## Criterios de aceptación

- **Dado** que soy administrador, **cuando** abro el panel, **entonces** veo la sección "Carrusel de inicio" en la navegación lateral.
- **Dado** la sección, **cuando** la abro, **entonces** veo las fotos actuales del carrusel en su orden, cada una con su posición y una acción para quitarla, y el botón "Guardar" deshabilitado.
- **Dado** la sección, **cuando** agrego una o más fotos (JPG, PNG o WebP), **entonces** se preparan en el navegador (WebP de 1200 y 2000 px de ancho) y aparecen al final, como cambio sin guardar.
- **Dado** una foto que el navegador no puede leer, **cuando** intento agregarla, **entonces** no se agrega y veo un aviso con el nombre del archivo.
- **Dado** las fotos, **cuando** arrastro una a otra posición, **entonces** el orden cambia en pantalla como cambio sin guardar.
- **Dado** las fotos, **cuando** uso el teclado (Alt y las flechas) sobre una foto, **entonces** puedo moverla igual que arrastrando, y un lector de pantalla anuncia su nueva posición.
- **Dado** las fotos, **cuando** quito una, **entonces** desaparece de la lista como cambio sin guardar. No se puede quitar la última foto.
- **Dado** 8 fotos, **cuando** intento agregar más, **entonces** no se agregan y veo que el máximo es 8. Si elijo varias y no caben todas, se agregan las que caben y se avisa cuántas quedaron fuera.
- **Dado** cambios sin guardar, **cuando** presiono "Guardar", **entonces** se suben las fotos nuevas a Garage, se guarda el orden, se borran de Garage las fotos quitadas y veo el aviso "Carrusel actualizado".
- **Dado** cambios sin guardar, **cuando** presiono "Descartar cambios", **entonces** vuelvo a ver las fotos guardadas en su orden.
- **Dado** que guardé, **cuando** un visitante abre o recarga `/`, **entonces** el carrusel muestra las fotos nuevas en el orden nuevo, sin volver a desplegar.
- **Dado** el entorno de desarrollo o el servidor de prueba, **cuando** se abre `/`, **entonces** el carrusel muestra las 3 fotos actuales, ya servidas desde Garage, en el mismo orden (como las fotos de ejemplo de los platos).
- **Dado** producción recién desplegada, **cuando** el administrador abre la sección, **entonces** ve que aún no hay fotos y puede agregar las primeras; mientras tanto el hero se ve sin fotos.
- **Dado** que no soy administrador, **cuando** intento leer o cambiar las fotos desde la API de administración, **entonces** se rechaza como las demás rutas del panel.

## Casos borde

- **Una sola foto**: el carrusel la muestra fija, sin puntos ni botón de pausa.
- **API caída o mientras cargan las fotos**: el hero se muestra igual con su fondo oscuro, el título y el enlace a la carta; no queda roto ni sin texto.
- **Fotos verticales o pequeñas**: se recortan para cubrir el hero (`object-cover`), como hoy.
- **Guardar que falla**: nada cambia en el carrusel (se guarda todo o nada), los cambios siguen en pantalla y se puede reintentar. Si alguna foto nueva alcanzó a subirse a Garage, se borra.
- **Salir con cambios sin guardar**: se pierden, como en los demás formularios del panel.
- **Dos administradores a la vez**: gana el último que guarda; su lista reemplaza a la anterior.
- **Foto que pesa más de lo permitido después de prepararla**: se rechaza al guardar con un aviso; las fotos de hasta 20 MB se aceptan porque se reducen antes de subirse (como en HU-47).

## Fuera de alcance

- Texto, enlace o botón propio por foto (el título y "Ver la carta" siguen fijos).
- Programar fotos por fecha o temporada.
- Recortar o editar la foto dentro del panel.

## Decisiones de la clarificación

- **Guardado**: con un botón "Guardar" para todos los cambios juntos (subir, quitar y ordenar), más "Descartar cambios"; la tienda no cambia hasta guardar.
- **Cantidad**: de 1 a 8 fotos; la última no se puede quitar.
- **Tamaños**: cada foto se guarda en dos WebP, de 1200 y 2000 px de ancho (sin agrandar las más pequeñas), y el navegador elige con `srcset` como hoy.
- **Fotos actuales y créditos**: las 3 fotos pasan de `frontend/public/hero/` a `seed-images/hero/`, igual que las fotos de ejemplo de los platos: el servicio `seed-images` las sube a Garage y `db/dev/R__sample_hero_slides.sql` las registra en su orden si el carrusel está vacío, solo en desarrollo y en el servidor de prueba (`docker-compose.demo.yml`). Producción empieza sin fotos y el administrador sube las primeras desde el panel. Sus créditos de Unsplash pasan a `seed-images/CREDITS.md`.

## Preguntas abiertas

Ninguna.
