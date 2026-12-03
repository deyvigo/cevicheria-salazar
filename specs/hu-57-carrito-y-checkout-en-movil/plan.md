# Plan: HU-57 — El carrito y el checkout en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`carrito/cart-page.tsx`, `checkout/delivery-step-page.tsx`, `checkout/payment-step-page.tsx`**: el `aside` del resumen lleva `border-t pt-6` bajo `md` y `sticky top-24 border-l pl-6` solo desde `md`; `py-6` bajo `md`. Igual margen en `checkout/order-result-page.tsx`.
- **`carrito/components/cart-item-row.tsx`**: bajo `md` la foto queda a la izquierda y ocupa todo el alto de la tarjeta (estirada en alto, ancho por la proporción 1:1, con tope de `max-w-24` y la tarjeta con `p-3`), y a su derecha van el nombre y el precio y, debajo, los controles alineados a la derecha, que bajan de línea si no caben (pantallas de 320 px); desde `md` la foto vuelve a 80 px y todo va en una fila. El botón de eliminar y su ícono son más pequeños bajo `md` (32 px y 16 px).
- **`carrito/components/quantity-stepper.tsx`**: prop `compact` que bajo `md` reduce los botones a 32 px, sus íconos a 16 px el campo a 32 × 40 px y la separación a 4 px; la usa solo el carrito.
- **`checkout/components/checkout-stepper.tsx`**: títulos de una palabra en `CHECKOUT_STEPS` ("Carrito", "Ingreso", "Entrega", "Pago", "¡Listo!"); bajo `md` descripción oculta, `p-4`, círculos de 32 px con `text-label` y títulos en `text-caption` (desde `md`, 40 px, `text-title-sm` y `text-body` en negrita).
- **`checkout/components/order-summary-table.tsx`**: la columna de precio unitario se muestra desde `sm`.
- **`checkout/use-scroll-to-top.ts`**: `useScrollToTop`, que sube la ventana al inicio al montar la pantalla con desplazamiento suave (sin animación si el sistema pide reducir el movimiento, como en la carta); lo usan Entrega, Pago y el resultado, porque el router conserva el scroll entre pantallas. `tests/setup.ts` reemplaza `window.scrollTo` (jsdom no lo implementa y llena la salida de avisos).
- **Componentes del design system**: ninguno nuevo.

## Seguridad

- Ninguna.

## Decisiones

- **Solo presentación**: CSS, los textos de los pasos y el scroll al entrar, sin cambios de lógica del checkout.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
