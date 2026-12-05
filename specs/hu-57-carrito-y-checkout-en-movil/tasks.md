# Tareas: HU-57 — El carrito y el checkout en móvil

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Resumen debajo del contenido bajo `md` en el carrito, Entrega y Pago, y márgenes móviles — cubre: resumen, escritorio — verificación: manual (solo CSS; las suites del carrito y del checkout siguen pasando)
- [x] Plato del carrito en dos filas bajo `md` — cubre: plato del carrito, plato agotado — verificación: manual (solo CSS; las suites siguen pasando)
- [x] Barra de pasos compacta bajo `md` — cubre: barra de pasos — verificación: manual (solo CSS; `checkout-stepper.test.tsx` sigue pasando)
- [x] Tabla del pedido sin precio unitario bajo `sm` — cubre: tabla del resultado — verificación: manual (solo CSS; las suites siguen pasando)
- [x] Subir al inicio al entrar a Entrega, Pago y el resultado — cubre: avance de paso — verificación: `tests/features/checkout/use-scroll-to-top.test.tsx`
- [x] Revisar en un celular real el carrito, Entrega, Pago y el resultado — cubre: criterios visuales — verificación: manual con `./scripts/dev.sh --lan`
