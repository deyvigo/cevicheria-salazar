# Plan: HU-49 — Correo de recuperación de contraseña con estilo

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- **Endpoints**: ninguno.
- **Capas**: Servicios. `MailService.buildPasswordResetBody` usa la plantilla `layout` de los correos del pedido, que ahora recibe un subtítulo opcional (nulo aquí), y arma el botón, el enlace de respaldo, el recuadro de reglas y el cierre.
- **Base de datos**: sin cambios.

## Frontend

- Sin cambios.

## Seguridad

- El nombre, el enlace (en el `href` y en el texto) y cada regla se escapan antes de entrar al HTML.

## Decisiones

- **Botón en una tabla con `bgcolor`**: Outlook no respeta el fondo ni el radio de un enlace; la celda de tabla sí.
- **`word-break` en el enlace de respaldo** para que un enlace largo no desborde la tarjeta en el celular.

## Impacto en docs/

- `docs/historias.md` y `docs/epicas.md` (nueva historia).
