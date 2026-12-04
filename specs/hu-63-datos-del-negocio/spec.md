# Spec: HU-63 — Datos del negocio editables desde el panel

**Épica**: [E6. Panel de administración](../../docs/epicas.md#e6)
**Estado**: Hecha

## Objetivo

Que el administrador pueda cambiar desde el panel los datos del negocio que se muestran en el pie de página de la tienda y en la Hoja de Reclamación, y el correo que recibe los avisos del Libro de Reclamaciones, sin tocar variables de entorno ni volver a desplegar.

## Actor(es)

Administrador (edita). Visitante y Cliente (ven los datos en el pie de página y en la constancia de su reclamo).

## Contexto (qué ya existe y qué falta)

- El pie de página (HU-50) muestra "Sobre nosotros" (texto fijo en el código) y, en "Datos del negocio", razón social, RUC, dirección, teléfono y horario de atención. Esos cinco datos vienen de variables `VITE_BUSINESS_*` que se fijan al compilar el frontend; los vacíos no se muestran.
- La constancia de la Hoja de Reclamación en la tienda (HU-51) usa la razón social, el RUC y la dirección de esas mismas variables.
- El backend arma los correos de la Hoja de Reclamación con `APP_BUSINESS_LEGAL_NAME`, `APP_BUSINESS_RUC` y `APP_BUSINESS_ADDRESS`, que deben coincidir a mano con las del frontend, y avisa de cada hoja nueva a `APP_COMPLAINTS_EMAIL`; si ese correo está vacío, la hoja solo se guarda.
- El nombre comercial "Cevichería Salazar" está fijo en el código (pie de página y correos) y no cambia en esta historia.

## Criterios de aceptación

- **Dado** que soy administrador, **cuando** abro el panel, **entonces** veo la sección "Datos del negocio" en la navegación lateral.
- **Dado** la sección Datos del negocio, **cuando** la abro, **entonces** veo un formulario con los valores actuales de: Sobre nosotros, Razón social, RUC, Dirección, Teléfono, Horario de atención y Correo del Libro de Reclamaciones.
- **Dado** el formulario, **cuando** guardo con razón social, RUC y dirección completos, **entonces** se guardan todos los datos y veo el aviso "Datos del negocio actualizados".
- **Dado** el formulario, **cuando** dejo vacía la razón social, el RUC o la dirección, **entonces** no se guarda y el campo muestra que es obligatorio.
- **Dado** el formulario, **cuando** escribo un RUC que no tiene exactamente 11 dígitos, **entonces** no se guarda y el campo indica "El RUC debe tener 11 dígitos.".
- **Dado** el formulario, **cuando** escribo un correo del Libro de Reclamaciones con formato inválido, **entonces** no se guarda y el campo lo indica.
- **Dado** el formulario, **cuando** dejo vacíos Sobre nosotros, Teléfono, Horario o el correo, **entonces** se guarda igual: lo vacío no se muestra en el pie de página y, sin correo, las hojas nuevas solo se guardan (como hoy).
- **Dado** que guardé cambios, **cuando** un visitante abre o recarga cualquier página de la tienda, **entonces** el pie de página muestra los datos nuevos, sin volver a desplegar.
- **Dado** que guardé cambios, **cuando** alguien presenta una Hoja de Reclamación, **entonces** la constancia en la tienda y los correos (copia al consumidor y aviso al negocio) usan la razón social, el RUC y la dirección nuevos, y el aviso llega al correo nuevo.
- **Dado** que no soy administrador, **cuando** intento leer o cambiar los datos desde la API de administración, **entonces** se rechaza como las demás rutas del panel.

## Casos borde

- **Primer arranque tras desplegar**: mientras el administrador no haya guardado nunca la sección, el backend toma razón social, RUC, dirección y correo de `APP_BUSINESS_*` y `APP_COMPLAINTS_EMAIL`, para no perder lo que ya estaba configurado. Teléfono y horario solo existían en el frontend (`VITE_BUSINESS_PHONE` y `VITE_BUSINESS_HOURS`), así que se cargan desde el panel después del despliegue.
- "Sobre nosotros" empieza con el texto que hoy está fijo en el código.
- Si los datos no se pueden cargar (sin conexión con la API), el pie de página muestra solo "Sobre nosotros" con el texto por defecto y el enlace al Libro de Reclamaciones, sin "Datos del negocio".
- Espacios al inicio o al final de cada campo se quitan al guardar; un campo con solo espacios cuenta como vacío.
- Una vez guardada la sección, cambiar las variables de entorno ya no tiene efecto.

## Fuera de alcance

- El nombre comercial, el logo y los colores.
- Historial de cambios de los datos del negocio.
- Varios correos para el aviso del Libro de Reclamaciones.

## Decisiones de la clarificación

- **Campos**: los del pie de página más el correo del Libro de Reclamaciones; el nombre comercial sigue fijo.
- **Migración**: los valores de las variables del backend se copian mientras la sección no se haya guardado nunca; las variables `VITE_BUSINESS_*` del frontend se retiran.
- **Obligatorios**: razón social, RUC (11 dígitos) y dirección, porque identifican al proveedor en la Hoja de Reclamación; el resto es opcional.

## Preguntas abiertas

Ninguna.
