import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/button';
import { Notification } from '@/components/notification';
import { SearchBox } from '@/components/search-box';
import { useAuth } from '@/context/auth-context';
import { CartLink } from '@/features/carrito/components/cart-link';
import { useLogout } from '@/features/auth/use-auth-mutations';
import { NOTICE_POSITION } from '@/components/notice-position';

export function Header() {
  const { user, isLoading } = useAuth();
  const logoutMutation = useLogout();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams] = useSearchParams();
  const searchTerm = searchParams.get('q') ?? '';
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function onPointerDown(event: MouseEvent) {
      if (!containerRef.current?.contains(event.target as Node)) setMenuOpen(false);
    }
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === 'Escape') {
        setMenuOpen(false);
        triggerRef.current?.focus();
      }
    }
    document.addEventListener('mousedown', onPointerDown);
    document.addEventListener('keydown', onKeyDown);
    return () => {
      document.removeEventListener('mousedown', onPointerDown);
      document.removeEventListener('keydown', onKeyDown);
    };
  }, [menuOpen]);

  async function handleLogout() {
    setMenuOpen(false);
    try {
      await logoutMutation.mutateAsync();
    } catch {
      // No server response: the session is still alive, so don't show the user as logged out
      setLogoutError(true);
      return;
    }
    setLogoutError(false);
    navigate('/', { state: { loggedOut: true } });
  }

  return (
    <header className="print:hidden grid grid-cols-[1fr_minmax(0,32rem)_1fr] items-center gap-6 border-b border-border bg-surface px-6 py-3">
      <div className="flex items-center gap-4 justify-self-start">
        <Link
          to="/"
          className="flex-none rounded-md focus-visible:shadow-focus focus-visible:outline-none"
        >
          <img src="/logo-header.png" alt="Salazar SAC" className="-my-1 size-14 object-contain" />
        </Link>
        <Link
          to="/menu"
          className="inline-flex min-h-12 items-center rounded-md px-4 text-button text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
        >
          Carta
        </Link>
      </div>

      {/* Keyed by the term so the field follows the URL (back button, cleared search) */}
      <SearchBox key={searchTerm} initialValue={searchTerm} />

      <div className="flex items-center gap-3 justify-self-end">
        <CartLink />
        {isLoading ? null : user ? (
          <div ref={containerRef} className="relative">
            <button
              ref={triggerRef}
              type="button"
              aria-haspopup="menu"
              aria-expanded={menuOpen}
              onClick={() => setMenuOpen((open) => !open)}
              className="inline-flex min-h-12 items-center gap-2 rounded-md px-4 text-button text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
            >
              {user.firstName}
              <span aria-hidden="true">▾</span>
            </button>
            {menuOpen ? (
              <div
                role="menu"
                className="absolute right-0 z-10 mt-2 min-w-48 rounded-lg border border-border bg-surface p-2 shadow-md"
              >
                {user.role === 'ADMINISTRADOR' ? (
                  <Link
                    to="/admin"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 w-full items-center rounded-md px-4 text-left text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
                  >
                    Panel de administración
                  </Link>
                ) : null}
                {user.role === 'CLIENTE' ? (
                  <Link
                    to="/perfil"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 w-full items-center rounded-md px-4 text-left text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
                  >
                    Mi perfil
                  </Link>
                ) : null}
                {user.role === 'CLIENTE' ? (
                  <Link
                    to="/perfil/mis-pedidos"
                    role="menuitem"
                    onClick={() => setMenuOpen(false)}
                    className="flex min-h-12 w-full items-center rounded-md px-4 text-left text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
                  >
                    Mis pedidos
                  </Link>
                ) : null}
                <button
                  type="button"
                  role="menuitem"
                  onClick={handleLogout}
                  className="flex min-h-12 w-full items-center rounded-md px-4 text-left text-body text-ink hover:bg-surface-celeste focus-visible:shadow-focus focus-visible:outline-none"
                >
                  Cerrar sesión
                </button>
              </div>
            ) : null}
          </div>
        ) : (
          <Button variant="secondary" onClick={() => navigate('/iniciar-sesion', { state: { from: location.pathname + location.search } })}>
            Iniciar sesión
          </Button>
        )}
      </div>

      {logoutError ? (
        <div className={NOTICE_POSITION}>
          <Notification
            variant="error"
            title="No pudimos cerrar tu sesión"
            message="Intenta de nuevo."
            onClose={() => setLogoutError(false)}
          />
        </div>
      ) : null}
    </header>
  );
}
