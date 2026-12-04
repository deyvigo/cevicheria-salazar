# Plan: HU-59 — Mi cuenta en móvil

Requiere `spec.md` en estado Clarificada (sin preguntas abiertas).

## Backend

- Sin cambios.

## Frontend

- **`src/components/mobile-nav.tsx`**: para el cliente, "Cuenta" pasa a ser un `NavLink` a `/perfil` (sin `end`, para que se marque en todo el perfil) con el mismo `goingTo` que las otras pestañas. El menú flotante, sus listeners de cierre y el aviso de error de cierre de sesión quedan solo para el administrador.
- **`src/features/perfil/account-page.tsx`** (nuevo): pantalla Mi cuenta. Título `Hola, {firstName}` (`font-display text-title-lg`), correo en `text-body text-ink-muted`, lista de `PROFILE_SECTIONS` dentro de una `Card` con los mismos íconos que el menú lateral y un `ChevronRightIcon` (nuevo, en `src/components/icons/`) a la derecha (filas de `min-h-12`, separadas con `divide-y divide-border`: el `Divider` del proyecto es un separador con texto), y "Cerrar sesión" como botón secundario a todo el ancho. Cada sección se abre con un `window.scrollTo({ top: 0 })` inmediato al tocarla, porque el router conserva el scroll. Usa `useSignOut` y muestra su `Notification` de error en `NOTICE_POSITION`.
- **`src/features/perfil/profile-index.tsx`** (nuevo): ruta índice de `/perfil`. Con `useMediaQuery('(min-width: 768px)')` redirige a `mi-informacion` (`replace`) en escritorio y muestra `AccountPage` en móvil; al cambiar de ancho, redirige.
- **`src/features/perfil/components/section-icon.tsx`** (nuevo): el `<svg>` de cada sección, que hoy está dentro de `profile-nav.tsx`, para usarlo en el menú lateral y en Mi cuenta.
- **`src/features/perfil/components/profile-nav.tsx`**: `hidden md:flex`.
- **`src/features/perfil/profile-layout.tsx`**: relleno vertical `py-4 md:py-6`, como el detalle del plato; bajo `md`, sobre el `Outlet`, un enlace "Volver" a `/perfil` con `ChevronLeftIcon`, igual que el del detalle del plato, salvo en el índice y en el detalle de un pedido (`/perfil/mis-pedidos/:orderId`, que ya trae el suyo), con `useMatch`.
- **`src/router.tsx`**: el índice de `/perfil` usa `ProfileIndex` en vez de `Navigate`.
- **Tests**: los casos de móvil de Mi cuenta, las secciones con "Volver", el detalle del pedido y el cambio de ancho van en `tests/features/perfil/profile-layout.test.tsx` (con `matchMedia` simulado), que ya monta el perfil completo, en vez de archivos aparte por componente.
- **Componentes del design system**: `Card`, `Button` (secundario), `Notification`.

## Seguridad

- Ninguna: Mi cuenta está bajo `ProfileGuard`, igual que las secciones.

## Decisiones

- **El índice decide por ancho** y no por la ruta de origen, para que un enlace a `/perfil` funcione igual desde la barra inferior, el menú del nombre o la barra de direcciones.
- **El "Volver" va en el layout** y no en cada sección, para no repetirlo en tres páginas.

## Impacto en docs/

- `docs/historias.md`, `docs/epicas.md` y `docs/cronograma.md` (nueva historia).
