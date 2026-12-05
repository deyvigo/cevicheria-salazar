import { render, screen, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { MobileNav } from '@/components/mobile-nav';
import { AuthProvider, type AuthUser } from '@/context/auth-context';
import { QueryWrapper } from '@tests/utils/query-wrapper';
import * as authApi from '@/features/auth/auth-api';
import { useCartStore } from '@/features/carrito/cart-store';

vi.mock('@/features/auth/auth-api');

const maria: AuthUser = {
  id: 1,
  email: 'maria@correo.com',
  firstName: 'María',
  lastName: 'Quispe',
  phone: '987654321',
  role: 'CLIENTE',
  hasPassword: true,
};

function LoginState() {
  return <p data-testid="login-from">{JSON.stringify(useLocation().state)}</p>;
}

function renderNav(initialEntry = '/menu') {
  return render(
    <MemoryRouter initialEntries={[initialEntry]}>
      <QueryWrapper>
        <AuthProvider>
          <MobileNav />
          <Routes>
            <Route path="*" element={<p>Pantalla</p>} />
            <Route path="/iniciar-sesion" element={<LoginState />} />
            <Route path="/" element={<p>Pagina de inicio</p>} />
          </Routes>
        </AuthProvider>
      </QueryWrapper>
    </MemoryRouter>,
  );
}

describe('MobileNav', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    localStorage.clear();
    useCartStore.setState({ items: [], lastAdded: null, lastRemoved: null });
  });

  it('marca la sección actual y enlaza Inicio, Carta y Carrito', async () => {
    vi.mocked(authApi.me).mockRejectedValue(new Error('401'));
    renderNav('/menu');

    const nav = screen.getByRole('navigation', { name: 'Navegación principal' });
    expect(within(nav).getByRole('link', { name: 'Carta' })).toHaveAttribute('aria-current', 'page');
    expect(within(nav).getByRole('link', { name: 'Inicio' })).not.toHaveAttribute('aria-current');
    expect(within(nav).getByRole('link', { name: 'Carrito' })).toHaveAttribute('href', '/cart');
    expect(await within(nav).findByRole('link', { name: 'Ingresar' })).toBeInTheDocument();
  });

  it('anuncia la cantidad de productos del carrito', async () => {
    vi.mocked(authApi.me).mockRejectedValue(new Error('401'));
    useCartStore.setState({ items: [{ productId: 1, quantity: 2 }, { productId: 2, quantity: 1 }] });
    renderNav();

    expect(await screen.findByRole('link', { name: 'Carrito, 2 productos' })).toBeInTheDocument();
  });

  it('lleva a iniciar sesión recordando la pantalla actual', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockRejectedValue(new Error('401'));
    renderNav('/menu?q=ceviche');

    await user.click(await screen.findByRole('link', { name: 'Ingresar' }));

    expect(screen.getByTestId('login-from')).toHaveTextContent('"from":"/menu?q=ceviche"');
  });

  it('lleva a un cliente a Mi cuenta y marca la pestaña en todo el perfil', async () => {
    vi.mocked(authApi.me).mockResolvedValue(maria);
    renderNav('/perfil/mis-pedidos/7');

    const account = await screen.findByRole('link', { name: 'Cuenta' });
    expect(account).toHaveAttribute('href', '/perfil');
    expect(account).toHaveAttribute('aria-current', 'page');
    expect(screen.queryByRole('button', { name: 'Cuenta' })).not.toBeInTheDocument();
  });

  it('el administrador conserva el menú y cierra la sesión desde él', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockResolvedValue({ ...maria, role: 'ADMINISTRADOR' });
    vi.mocked(authApi.logout).mockResolvedValue();
    renderNav();

    await user.click(await screen.findByRole('button', { name: 'Cuenta' }));
    await user.click(screen.getByRole('menuitem', { name: 'Cerrar sesión' }));

    expect(await screen.findByText('Pagina de inicio')).toBeInTheDocument();
  });

  it('ofrece el panel de administración a un administrador', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockResolvedValue({ ...maria, role: 'ADMINISTRADOR' });
    renderNav();

    await user.click(await screen.findByRole('button', { name: 'Cuenta' }));

    expect(screen.getByRole('menuitem', { name: 'Panel de administración' })).toHaveAttribute('href', '/admin');
    expect(screen.queryByRole('menuitem', { name: 'Mi perfil' })).not.toBeInTheDocument();
  });

  it('cierra el menú con Escape', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockResolvedValue({ ...maria, role: 'ADMINISTRADOR' });
    renderNav();

    await user.click(await screen.findByRole('button', { name: 'Cuenta' }));
    await user.keyboard('{Escape}');

    expect(screen.queryByRole('menu')).not.toBeInTheDocument();
  });

  it('sube al inicio de la pantalla al cambiar de pestaña, también al tocar la actual', async () => {
    const user = userEvent.setup();
    vi.mocked(authApi.me).mockRejectedValue(new Error('401'));
    const scrollTo = vi.spyOn(window, 'scrollTo');
    renderNav('/menu');
    expect(scrollTo).not.toHaveBeenCalled();

    await user.click(screen.getByRole('link', { name: 'Inicio' }));
    expect(await screen.findByText('Pagina de inicio')).toBeInTheDocument();
    expect(scrollTo).toHaveBeenCalledTimes(1);
    expect(scrollTo).toHaveBeenCalledWith({ top: 0, behavior: 'smooth' });

    await user.click(screen.getByRole('link', { name: 'Inicio' }));
    expect(scrollTo).toHaveBeenCalledTimes(2);
    scrollTo.mockRestore();
  });
});
