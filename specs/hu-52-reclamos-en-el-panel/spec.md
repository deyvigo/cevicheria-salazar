# Spec: HU-52 — Reclamos en el panel de administración

**Épica**: [E6. Panel de administración](../../docs/epicas.md#e6)
**Estado**: Hecha

## Objetivo

Que el administrador vea en el panel los reclamos y quejas que llegan por el Libro de Reclamaciones (HU-51), entre a cada hoja, la responda desde ahí y sepa cuáles están por vencer, para cumplir el plazo de respuesta (15 días hábiles) sin depender de buscar correos.

## Actor(es)

Administrador.

## Contexto (qué ya existe y qué falta)

- HU-51 guarda cada hoja en `complaints` y avisa al negocio por correo (`APP_COMPLAINTS_EMAIL`), pero no hay forma de leerla desde la app, ni de saber si ya se respondió.
- El panel `/admin` tiene secciones con tabla, filtros y diálogo de detalle (Pedidos, Cupones); se agregan en `admin-sections.ts`.
- La respuesta al consumidor hoy se escribe a mano desde el correo del negocio y no queda registrada.
- Las hojas se conservan dos años y no se borran ni se editan.

## Criterios de aceptación

### Tabla

- **Dado** que soy administrador, **cuando** entro al panel, **entonces** veo la sección "Reclamos" en la navegación.
- **Dado** la sección, **cuando** la abro, **entonces** veo una tabla con número de hoja, fecha, tipo (Reclamo o Queja), consumidor, producto o servicio, estado (Pendiente o Respondida) y fecha límite de respuesta, de la más reciente a la más antigua, paginada como Pedidos.
- **Dado** la tabla, **cuando** abro la sección por primera vez, **entonces** muestra por defecto solo las hojas Pendientes; puedo cambiar el filtro a Respondidas o Todas.
- **Dado** los filtros, **cuando** elijo un tipo, **entonces** la tabla muestra solo ese tipo; **cuando** busco por número de hoja, nombre, apellido, documento o correo, **entonces** muestra las coincidencias.
- **Dado** una hoja Pendiente, **cuando** la miro en la tabla, **entonces** su fecha límite dice "Vence en N días" (o "Vence hoy"), resaltada cuando faltan 3 días hábiles o menos, y "Vencida" cuando ya pasó.
- **Dado** una hoja Respondida, **cuando** la miro, **entonces** no muestra aviso de vencimiento y sí la fecha en que se respondió.
- **Dado** que no hay hojas con ese filtro, **cuando** miro la tabla, **entonces** veo un mensaje de lista vacía.

### Detalle y respuesta

- **Dado** una fila, **cuando** la abro, **entonces** veo la hoja completa: tipo, número y fecha, datos del consumidor (nombres, documento, teléfono, correo), tutor si es menor, código de pedido, producto o servicio, monto reclamado, detalle y pedido del consumidor.
- **Dado** una hoja Pendiente, **cuando** escribo una respuesta y la envío, **entonces** el consumidor la recibe por correo con el diseño de marca, la hoja pasa a Respondida y queda guardada la respuesta, la fecha y quién la envió.
- **Dado** una hoja Respondida, **cuando** la abro, **entonces** veo la respuesta enviada, su fecha y el administrador que la envió, sin poder editarla ni volver a enviarla.
- **Dado** el formulario de respuesta, **cuando** lo envío vacío o con más de 3000 caracteres, **entonces** se marca el error en el campo y no se envía nada.
- **Dado** que se pulsa dos veces "Enviar respuesta", **cuando** llega la segunda, **entonces** no se envía un segundo correo ni se cambia la respuesta.
- **Dado** que el correo no se pudo enviar, **cuando** respondo, **entonces** la hoja sigue Pendiente, veo el error y puedo reintentar.

### Acceso y seguridad

- **Dado** una persona sin sesión o con rol Cliente, **cuando** pide la lista, una hoja o responde, **entonces** recibe 401 o 403 y no se entrega ningún dato.
- **Dado** el correo de respuesta, **cuando** se construye, **entonces** el texto escrito por el administrador y los datos del consumidor se escapan para no romper el HTML.

## Casos borde

- La fecha límite cuenta 15 días hábiles (lunes a viernes) desde el día de la hoja, en hora de Lima. No se descuentan feriados: queda como una estimación conservadora que puede ser un día o dos más corta que la real.
- Las hojas anteriores a esta historia quedan Pendientes y con su fecha límite calculada desde su fecha.
- Una hoja respondida nunca vuelve a Pendiente.
- Dos administradores respondiendo la misma hoja a la vez: gana la primera; la segunda recibe un conflicto y ve la respuesta ya enviada.
- Textos largos del consumidor se muestran completos en el detalle, con saltos de línea, sin romper el diseño en celular.

## Fuera de alcance

- Feriados nacionales en el cálculo del plazo.
- Adjuntos en la respuesta, borradores o plantillas de respuesta.
- Reabrir, editar o borrar una hoja o su respuesta.
- Exportar las hojas (PDF, Excel) o ver estadísticas de reclamos.
- Notificaciones en vivo o alertas por correo de hojas por vencer; la tabla las resalta, nada más.
- Ver el reclamo desde la cuenta del cliente.

## Decisiones de la clarificación

- **Lectura y respuesta desde el panel**: la respuesta se envía por correo desde la app y queda registrada (estado, texto, fecha y administrador); es lo que permite conservar la constancia de que se respondió.
- **Dos estados**: Pendiente y Respondida. Sin estados intermedios.
- **Plazo simple**: 15 días hábiles de lunes a viernes, sin feriados; se calcula en el backend y se muestra como "Vence en N días".
- **Resaltado de vencimiento**: la tabla resalta las hojas con 3 días hábiles o menos y las vencidas; sin alertas fuera de la pantalla.
- **Sección propia** "Reclamos" en el panel, con el mismo patrón de tabla, filtros y diálogo que Pedidos.

## Preguntas abiertas

Ninguna.
