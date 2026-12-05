import { useState, type ReactNode } from 'react';
import { NavLink } from 'react-router-dom';
import { Notification } from '@/components/notification';
import { ADMIN_ACCOUNT_SECTION, ADMIN_SECTIONS } from '@/features/admin/admin-sections';
import { useNewOrders } from '@/features/admin/admin-orders-live';
import { useAdminSession } from '@/features/admin/admin-session';
import { PERSON_ICON_PATHS } from '@/features/perfil/components/person-icon';
import { NOTICE_POSITION } from '@/components/notice-position';

const ITEM_CLASSES =
  'flex min-h-12 w-full items-center gap-3 rounded-md text-left text-body focus-visible:shadow-focus focus-visible:outline-none';

function Icon({ children }: { children: ReactNode }) {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 24 24"
      className="h-5 w-5 flex-none"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      {children}
    </svg>
  );
}

const SECTION_ICONS: Record<(typeof ADMIN_SECTIONS)[number]['path'] | typeof ADMIN_ACCOUNT_SECTION.path, ReactNode> = {
  platos: (
    <>
      <path d="M4 15h16a8 8 0 0 0-16 0Z" />
      <path d="M3 19h18" />
    </>
  ),
  categorias: (
    <>
      <path d="M12 3 3 8l9 5 9-5-9-5Z" />
      <path d="m3 13 9 5 9-5" />
    </>
  ),
  'zonas-delivery': (
    <>
      <path d="M12 21s-7-6.2-7-12a7 7 0 0 1 14 0c0 5.8-7 12-7 12Z" />
      <circle cx="12" cy="9" r="2.5" />
    </>
  ),
  pedidos: (
    <>
      <rect x="5" y="4" width="14" height="17" rx="2" />
      <path d="M9 4h6v3H9zM9 12h6M9 16h6" />
    </>
  ),
  reclamos: (
    <>
      <path d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H9l-5 4V5Z" />
      <path d="M12 7v4M12 14h.01" />
    </>
  ),
  cupones: (
    <>
      <path d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-2a2 2 0 0 0 0-4Z" />
      <path d="m9.5 14.5 5-5" />
      <circle cx="9.5" cy="9.5" r=".5" />
      <circle cx="14.5" cy="14.5" r=".5" />
    </>
  ),
  reportes: <path d="M4 20V10M10 20V4M16 20v-8M22 20H2" />,
  carrusel: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="2" />
      <circle cx="9" cy="10" r="1.5" />
      <path d="m21 15-5-5-8 9" />
    </>
  ),
  'datos-del-negocio': (
    <>
      <path d="M3 9 5 4h14l2 5" />
      <path d="M3 9a3 3 0 0 0 6 0 3 3 0 0 0 6 0 3 3 0 0 0 6 0" />
      <path d="M5 12v8h14v-8M10 20v-5h4v5" />
    </>
  ),
  'mi-informacion': PERSON_ICON_PATHS,
};

function CountBadge({ count }: { count: number }) {
  return (
    <span
      aria-hidden="true"
      className="absolute -top-2 -right-2.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-aji-800 px-1 text-caption leading-none text-surface"
    >
      {count > 9 ? '9+' : count}
    </span>
  );
}

export function AdminNav() {
  const { signOut } = useAdminSession();
  const { newOrderIds } = useNewOrders();
  const [collapsed, setCollapsed] = useState(false);
  const [signOutError, setSignOutError] = useState(false);

  async function handleSignOut() {
    setSignOutError(false);
    try {
      await signOut();
    } catch {
      setSignOutError(true);
    }
  }

  const itemLayout = collapsed ? 'justify-center' : 'px-4';
  const labelClasses = collapsed ? 'sr-only' : '';

  return (
    <>
      <aside
        className={`flex h-full flex-none flex-col border-r border-border bg-surface p-2 transition-[width] ${
          collapsed ? 'w-16' : 'w-64'
        }`}
      >
        <div className={`flex min-h-12 items-center ${collapsed ? 'justify-center' : 'justify-between pl-4'}`}>
          {collapsed ? null : (
            <span className="font-display text-ink text-title-md">Administrador</span>
          )}
          <button
            type="button"
            aria-label={collapsed ? 'Expandir menú' : 'Contraer menú'}
            aria-expanded={!collapsed}
            onClick={() => setCollapsed((value) => !value)}
            className="inline-flex h-12 w-12 flex-none items-center justify-center rounded-md text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
          >
            <Icon>
              <rect x="3" y="4" width="18" height="16" rx="2" />
              <path d="M9 4v16" />
            </Icon>
          </button>
        </div>

        <nav aria-label="Panel de administración" className="mt-2">
          <ul className="flex flex-col gap-1">
            {[...ADMIN_SECTIONS, ADMIN_ACCOUNT_SECTION].map((section) => (
              <li key={section.path}>
                <NavLink
                  to={`/admin/${section.path}`}
                  title={collapsed ? section.label : undefined}
                  className={({ isActive }) =>
                    `${ITEM_CLASSES} ${itemLayout} ${isActive ? 'bg-action-secondary font-bold text-ink' : 'text-ink hover:bg-surface-celeste'}`
                  }
                >
                  <span className="relative flex flex-none">
                    <Icon>{SECTION_ICONS[section.path]}</Icon>
                    {section.path === 'pedidos' && newOrderIds.size > 0 ? <CountBadge count={newOrderIds.size} /> : null}
                  </span>
                  <span className={labelClasses}>{section.label}</span>
                  {section.path === 'pedidos' && newOrderIds.size > 0 ? (
                    <span className="sr-only">
                      {newOrderIds.size === 1 ? ', 1 pedido nuevo sin revisar' : `, ${newOrderIds.size} pedidos nuevos sin revisar`}
                    </span>
                  ) : null}
                </NavLink>
              </li>
            ))}
          </ul>
        </nav>

        <button
          type="button"
          onClick={handleSignOut}
          title={collapsed ? 'Cerrar sesión' : undefined}
          className={`${ITEM_CLASSES} ${itemLayout} mt-auto text-ink hover:bg-surface-celeste`}
        >
          <Icon>
            <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
          </Icon>
          <span className={labelClasses}>Cerrar sesión</span>
        </button>
      </aside>
      {signOutError ? (
        <div className={NOTICE_POSITION}>
          <Notification
            variant="error"
            title="No pudimos cerrar tu sesión"
            message="Intenta de nuevo."
            onClose={() => setSignOutError(false)}
          />
        </div>
      ) : null}
    </>
  );
}
