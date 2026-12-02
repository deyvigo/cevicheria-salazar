# Tareas: HU-50 — Pie de página de la tienda

Requiere `plan.md`. Cada tarea indica qué criterio(s) de `spec.md` cubre y cómo se verifica.

- [x] Crear `src/lib/business-info.ts` con el nombre, el texto de "Sobre nosotros" y los datos opcionales (razón social, RUC, dirección, teléfono, horario) — cubre: contenido del pie, datos que no están definidos — verificación: `tests/components/footer.test.tsx`
- [x] Crear `src/components/footer.tsx` con "Sobre nosotros", los datos del negocio y los derechos con el año actual, responsive y con los tokens del design system — cubre: contenido, columnas y apilado, accesibilidad, contraste — verificación: `tests/components/footer.test.tsx` (región de cierre, texto, filas solo con dato, año actual) y `pnpm lint`
- [x] Añadir `<Footer />` a `src/components/layout.tsx`, abajo del todo — cubre: pie en las pantallas de la tienda y de Mi cuenta, pegado abajo con poco contenido, ausencia en autenticación y `/admin` — verificación: ampliar `tests/components/layout.test.tsx` (el pie aparece bajo el contenido)
- [x] Actualizar el estado de la spec y del plan — cubre: coherencia de la documentación — verificación: revisión
- [x] Revisar el pie en el navegador (escritorio y celular, con poco y mucho contenido, en checkout y en Mi cuenta) — cubre: todos los criterios visuales — verificación: manual
- [ ] Validar con el negocio el texto de "Sobre nosotros" y recibir los datos (razón social, RUC, dirección, teléfono, horario) para completarlos en `business-info.ts` — cubre: contenido del pie — verificación: manual (pendiente del negocio; no bloquea la historia: sin datos el pie se muestra sin esa sección)
