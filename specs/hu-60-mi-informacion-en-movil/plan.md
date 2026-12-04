# Plan: HU-60 — Mi información en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/features/perfil/my-information-page.tsx`**:
  - La lista de datos (`dl`) es una columna (`flex flex-col gap-3`) bajo `sm` y vuelve a la grilla `grid-cols-[8rem_1fr]` desde `sm`. Cada par etiqueta/valor va en un `div` `flex flex-col gap-0.5` que desde `sm` pasa a `contents`, para que la grilla siga alineando las etiquetas.
  - "Editar datos" y "Cambiar contraseña"/"Crear contraseña" con `w-full sm:w-auto`.
- **Componentes del design system**: `Card` y `Button`, sin cambios.

## Seguridad

- Ninguna.

## Decisiones

- **Solo CSS**, sin cambiar el marcado semántico (`dl`, `dt`, `dd`): los tests existentes de la página siguen describiendo el comportamiento.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
