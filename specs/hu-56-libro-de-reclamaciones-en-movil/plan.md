# Plan: HU-56 — El Libro de Reclamaciones en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`reclamos/complaint-page.tsx`**: `py-6` bajo `md` (formulario y constancia) y "Enviar hoja" con `w-full md:w-auto`.
- **`reclamos/components/complaint-receipt.tsx`**: la lista de datos es una sola columna bajo `md` (etiqueta arriba y valor debajo, con `mb-2` entre datos) y `grid-cols-[9rem_1fr]` desde `md`; "Imprimir" con `w-full md:w-auto`.
- **Componentes del design system**: ninguno nuevo.

## Seguridad

- Ninguna.

## Decisiones

- **Solo CSS**, sin cambios de marcado.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
