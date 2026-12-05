# Plan: HU-50 — Pie de página de la tienda

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **Pantallas**: todas las que cuelgan de `Layout` (inicio, menú, detalle de plato, carrito, checkout, resultado del pedido y `/perfil`). Las de autenticación y `/admin` no cambian.
- **`src/components/footer.tsx`**: `Footer`, un `<footer>` (región de cierre) con la sección "Sobre nosotros", los datos del negocio y la línea de derechos con el año actual. Recibe `info` por prop, con la constante como valor por defecto, para poder probar sus variantes.
- **`src/lib/business-info.ts`**: constantes del negocio: nombre comercial, texto de "Sobre nosotros" y los datos opcionales (razón social, RUC, dirección, teléfono, horario). Un dato sin valor no se muestra y, sin ninguno, tampoco la sección "Datos del negocio". La línea de derechos usa el nombre comercial.
- **`src/components/layout.tsx`**: se añade `<Footer />` después de `<Outlet />`. El contenedor ya es una columna de alto mínimo `min-h-svh`, así que el pie lleva `mt-auto` para quedar abajo del todo con poco contenido.
- **Estilos**: Tailwind con los tokens del design system (`bg-surface-celeste`, `border-border`, `text-ink`, `text-ink-muted`, escala `text-body-sm`, `text-label`, `font-display` para el título); columnas con `grid` desde el ancho medio y apiladas en celular. Sin colores ni tamaños fuera de las utilities (`pnpm lint` lo verifica).
- **Componentes del design system**: ninguno de `design-system/components/`; es un bloque de texto.
- **Notificaciones**: no cambia nada, `NOTICE_POSITION` ya las deja por encima de todo.

## Seguridad

- Ninguna: contenido estático, sin entradas del usuario.

## Decisiones

- **Constantes en el frontend y no en la base de datos**: los datos del negocio casi no cambian y editarlos desde el panel queda fuera de alcance.
- **Sin enlaces**: el pie no repite la navegación del encabezado; HU-51 le añadirá el enlace al Libro de Reclamaciones.
- **Año calculado en el cliente** (`new Date().getFullYear()`), para no tener que actualizarlo cada enero.

## Impacto en docs/

- `docs/historias.md` y `docs/epicas.md` (nueva historia).
- Ninguno más: `frontend/src/components/README.md` describe solo los wrappers del design system y el pie no lo es.
