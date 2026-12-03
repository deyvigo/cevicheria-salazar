# Spec: HU-51 — Libro de Reclamaciones virtual

**Épica**: [E5. Perfil del cliente](../../docs/epicas.md#e5)
**Estado**: En implementación

## Objetivo

Que cualquier persona pueda presentar un reclamo o una queja a la cevichería desde la tienda, llenando una Hoja de Reclamación virtual, y recibir una copia por correo, como exige la normativa de protección al consumidor para los comercios electrónicos. El enlace a esta pantalla va en el pie de página de la tienda (HU-50), visible en todas sus pantallas.

## Actor(es)

Visitante y Cliente (no hace falta tener cuenta). El negocio recibe los reclamos.

## Contexto (qué ya existe y qué falta)

- HU-50 dejó el pie de página en todas las pantallas de la tienda, sin enlaces, con el lugar previsto para este. También dejó las constantes del negocio (`business-info.ts`), donde faltan hoy la razón social, el RUC y la dirección, que la hoja debe mostrar.
- El proyecto ya envía correos con la plantilla de marca (HU-48 y HU-49) y limita intentos con Redis (HU-02 y HU-03).
- No hay nada para reclamos: ni pantalla, ni registro, ni aviso al negocio.
- Referencia normativa (a verificar en el texto oficial antes de cerrar, ver preguntas abiertas): Código de Protección y Defensa del Consumidor (Ley 29571) y su reglamento del Libro de Reclamaciones (DS 011-2011-PCM, con el formato de hoja del DS 101-2022-PCM), y la Ley 32495 que extiende la obligación a las plataformas digitales de comercio electrónico con un enlace visible y accesible.

## Criterios de aceptación

### Acceso

- **Dado** cualquier pantalla de la tienda que muestra el pie de página, **cuando** miro el pie, **entonces** veo el enlace "Libro de Reclamaciones", y al pulsarlo voy a la pantalla del libro sin recargar la página.
- **Dado** que no tengo sesión, **cuando** abro la pantalla del libro (por el enlace o escribiendo su dirección), **entonces** puedo ver y llenar la hoja sin iniciar sesión.

### Hoja de Reclamación

- **Dado** la pantalla del libro, **cuando** la abro, **entonces** veo los datos del proveedor (nombre o razón social, RUC y dirección del establecimiento), y una explicación breve de qué es un reclamo (disconformidad con el producto o el servicio) y qué es una queja (malestar con la atención, sin afectar el producto).
- **Dado** la hoja, **cuando** la lleno, **entonces** debo indicar: si es un reclamo o una queja; mis nombres y apellidos, tipo y número de documento de identidad, teléfono y correo (el correo es obligatorio y es por donde recibo la copia y la respuesta); el producto o servicio relacionado (con el código del pedido si lo tengo) y, si corresponde, el monto reclamado; el detalle del reclamo o la queja; y lo que pido al negocio.
- **Dado** que soy menor de edad, **cuando** marco que lo soy, **entonces** la hoja me pide también los datos de mi padre, madre o tutor.
- **Dado** que tengo sesión de cliente, **cuando** abro la hoja, **entonces** mis nombres, correo y teléfono vienen rellenos y puedo corregirlos.
- **Dado** la hoja, **cuando** la envío sin completar un campo obligatorio o con un formato inválido (correo, número de documento, teléfono), **entonces** veo el error junto al campo, no se envía y lo que escribí se conserva.
- **Dado** la hoja completa, **cuando** quiero enviarla, **entonces** debo marcar que declaro que la información es verdadera; esa confirmación, con la fecha y la hora, reemplaza a la firma.

### Envío y constancia

- **Dado** una hoja válida, **cuando** la envío, **entonces** queda registrada con un número correlativo y su fecha y hora, y veo una pantalla de constancia con ese número, los datos que llené y el plazo en el que recibiré respuesta (15 días hábiles, a verificar), que llegará por el correo que indiqué.
- **Dado** que envié la hoja, **cuando** veo la constancia, **entonces** puedo imprimirla sin costo, y la impresión muestra la hoja completa sin el resto de la tienda.
- **Dado** que envié la hoja, **cuando** se registra, **entonces** recibo una copia en el correo que indiqué, con la plantilla de los demás correos de la cevichería.
- **Dado** que se registró un reclamo o una queja, **cuando** se guarda, **entonces** el negocio recibe un aviso por correo con todos los datos de la hoja.
- **Dado** que el correo al consumidor o al negocio falla, **cuando** el servidor lo intenta, **entonces** la hoja queda registrada igual y el error solo se registra; el consumidor ve igualmente su constancia.
- **Dado** que pulso "Enviar" dos veces seguidas, **cuando** se procesa, **entonces** se registra una sola hoja.
- **Dado** que envío demasiadas hojas en poco tiempo, **cuando** supero el límite, **entonces** veo un mensaje de espera y no se registra ninguna más.

## Casos borde

- Los textos largos tienen un máximo de caracteres, con un contador visible, y se rechazan pasados ese máximo.
- El código de pedido es opcional; si lo escribo y no existe o es de otra persona, la hoja se registra igual (no se revela si el pedido existe).
- Los datos de las hojas se conservan al menos dos años desde su presentación; ningún proceso del sistema las borra.
- El texto escrito por el consumidor se escapa en todos los correos y pantallas.
- En el celular la hoja se llena en una sola columna, sin scroll horizontal.
- Si faltan en la configuración la razón social, el RUC o la dirección del negocio, la hoja no puede mostrarse completa (ver preguntas abiertas).

## Fuera de alcance

- Ver los reclamos y registrar las respuestas desde el panel de administración (historia aparte): por ahora el negocio los recibe por correo y quedan guardados.
- Enviar o seguir la respuesta del negocio al consumidor dentro de la tienda: se responde únicamente por el correo indicado, sin cartas ni domicilio.
- Adjuntar archivos o fotos.
- Reenviar los reclamos a Indecopi o integrarse con su plataforma "Tu Libro de Reclamaciones".
- El libro físico de respaldo del establecimiento, que es un proceso del negocio.
- Mostrar el enlace en las pantallas de registro, inicio de sesión y recuperación de contraseña (no tienen pie de página).

## Decisiones de la clarificación

- **El correo es el único medio de contacto obligatorio** para la copia y la respuesta. No se envían cartas, así que la hoja no pide el domicilio del consumidor.
- **Campos de la hoja**: los de los criterios de aceptación. Se comparan con el texto vigente de la normativa antes de cerrar la historia, en particular si el domicilio del consumidor es obligatorio en el libro virtual (ver tareas).
- **Datos del proveedor**: la razón social, el RUC y la dirección vienen de la configuración del negocio. Sin ellos el libro no se publica en producción.
- **Aviso al negocio** por correo a una dirección configurable por variable de entorno (`APP_COMPLAINTS_EMAIL`); sin ella el reclamo solo se guarda y se registra una advertencia.
- **Copia al consumidor** siempre, además de la impresión.
- **Límite**: 5 hojas por hora por dirección IP y un campo trampa oculto contra bots.
- **Número de hoja**: correlativo por año, formato `HR-2026-000123`.
- **Panel de administración** para ver y responder los reclamos: historia aparte (HU-52). Mientras tanto, aviso por correo y registro en la base de datos.
- **Épica E5**, por su relación con los pedidos y la atención al cliente.

## Preguntas abiertas

Ninguna.
