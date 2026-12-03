import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { CartIcon } from '@/components/icons/cart-icon';
import { HomeIcon } from '@/components/icons/home-icon';
import { MenuIcon } from '@/components/icons/menu-icon';
import { UserIcon } from '@/components/icons/user-icon';
import { Notification } from '@/components/notification';
import { NOTICE_POSITION } from '@/components/notice-position';
import { useAuth } from '@/context/auth-context';
import { useSignOut } from '@/features/auth/use-sign-out';
import { selectProductCount, useCartStore } from '@/features/carrito/cart-store';
import { scrollToTop } from '@/lib/use-scroll-to-top';

const ITEM =
  'relative flex min-h-16 flex-1 flex-col items-center justify-center gap-1 text-caption focus-visible:shadow-focus focus-visible:outline-none';
const MENU_ITEM =
  'flex min-h-12 w-full items-center rounded-md px-4 text-left text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none';

function itemClass({ isActive }: { isActive: boolean }) {
  return `${ITEM} ${isActive ? 'font-bold text-action' : 'text-ink-muted'}`;
}

function Item({
  to,
  end,
  label,
  onNavigate,
  children,
}: {
  to: string;
  end?: boolean;
  label: string;
  onNavigate: () => void;
  children: ReactNode;
}) {
  return (
    <NavLink to={to} end={end} onClick={onNavigate} className={itemClass}>
      {children}
      {label}
    </NavLink>
  );
}

export function MobileNav() {
  const { user, isLoading } = useAuth();
  const count = useCartStore(selectProductCount);
  const { pathname, search, key } = useLocation();
  const { signOut, failed, dismissFailure } = useSignOut();
  const [menuOpen, setMenuOpen] = useState(false);
  // Closing during render on a route change, same pattern as the cart link
  const [openedAt, setOpenedAt] = useState(pathname);
  if (openedAt !== pathname) {
    setOpenedAt(pathname);
    setMenuOpen(false);
  }
  // Scrolling waits for the new screen: doing it on click would only scroll the screen being left
  const scrollPending = useRef(false);
  useEffect(() => {
    if (!scrollPending.current) return;
    scrollPending.current = false;
    scrollToTop();
  }, [key]);
  const goingTo = () => {
    scrollPending.current = true;
  };
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: Event) {
      if (!containerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('pointerdown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('pointerdown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  const cartLabel = count === 0 ? 'Carrito' : `Carrito, ${count} ${count === 1 ? 'producto' : 'productos'}`;

  return (
    <>
      <nav
        aria-label="Navegación principal"
        className="fixed inset-x-0 bottom-0 z-30 flex border-t border-border bg-surface pb-[env(safe-area-inset-bottom)] md:hidden print:hidden"
      >
        <Item to="/" end label="Inicio" onNavigate={goingTo}>
          <HomeIcon className="h-6 w-6" />
        </Item>
        <Item to="/menu" label="Carta" onNavigate={goingTo}>
          <MenuIcon className="h-6 w-6" />
        </Item>
        <NavLink to="/cart" aria-label={cartLabel} onClick={goingTo} className={itemClass}>
          <CartIcon className="h-6 w-6" />
          <span aria-hidden="true">Carrito</span>
          {count > 0 ? (
            <span
              aria-hidden="true"
              className="absolute top-2 left-1/2 flex h-5 min-w-5 translate-x-1 items-center justify-center rounded-full bg-action px-1 text-caption leading-none text-on-action"
            >
              {count > 99 ? '99+' : count}
            </span>
          ) : null}
        </NavLink>

        {isLoading ? (
          <div className={ITEM} aria-hidden="true" />
        ) : user ? (
          <div ref={containerRef} className="relative flex flex-1">
            <button
              ref={triggerRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className={`${ITEM} ${menuOpen ? 'font-bold text-action' : 'text-ink-muted'}`}
            >
              <UserIcon className="h-6 w-6" />
              Cuenta
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-2 bottom-full z-10 mb-2 min-w-56 rounded-lg border border-border bg-surface p-2 shadow-md"
              >
                <p className="px-4 py-2 text-label text-ink-muted">{user.firstName}</p>
                {user.role === 'ADMINISTRADOR' ? (
                  <Link to="/admin" role="menuitem" onClick={goingTo} className={MENU_ITEM}>
                    Panel de administración
                  </Link>
                ) : (
                  <>
                    <Link to="/perfil" role="menuitem" onClick={goingTo} className={MENU_ITEM}>
                      Mi perfil
                    </Link>
                    <Link to="/perfil/mis-pedidos" role="menuitem" onClick={goingTo} className={MENU_ITEM}>
                      Mis pedidos
                    </Link>
                  </>
                )}
                <button
                  type="button"
                  role="menuitem"
                  onClick={() => {
                    setMenuOpen(false);
                    void signOut();
                  }}
                  className={MENU_ITEM}
                >
                  Cerrar sesión
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <Link to="/iniciar-sesion" state={{ from: pathname + search }} className={`${ITEM} text-ink-muted`}>
            <UserIcon className="h-6 w-6" />
            Ingresar
          </Link>
        )}
      </nav>

      {failed ? (
        <div className={NOTICE_POSITION}>
          <Notification
            variant="error"
            title="No pudimos cerrar tu sesión"
            message="Intenta de nuevo."
            onClose={dismissFailure}
          />
        </div>
      ) : null}
    </>
  );
}
