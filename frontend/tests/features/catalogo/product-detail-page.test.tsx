import { render, screen } from '@testing-library/react';
import { AxiosError } from 'axios';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryWrapper } from '@tests/utils/query-wrapper';
import * as catalogApi from '@/features/catalogo/catalog-api';
import type { Page, Product, ProductDetail } from '@/features/catalogo/catalog-api';
import { useCartStore } from '@/features/carrito/cart-store';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import userEvent from '@testing-library/user-event';
import { ProductDetailPage } from '@/features/catalogo/product-detail-page';

vi.mock('@/features/catalogo/catalog-api');

const DETAIL: ProductDetail = {
  id: 7,
  name: 'Ceviche clásico',
  description: 'Pescado fresco con limón.',
  price: 32,
  rating: 4.5,
  reviewCount: 2,
  available: true,
  stock: 10,
  category: { id: 2, name: 'Ceviches', slug: 'ceviches' },
  images: ['http://m/a.jpg', 'http://m/b.jpg'],
};

function renderAt(entry: string | { pathname: string; state: unknown }) {
  const router = createMemoryRouter(
    [
      { path: '/products/:id', element: <ProductDetailPage /> },
      { path: '/cart', element: <p>Pantalla del carrito</p> },
    ],
    { initialEntries: [entry] },
  );
  return render(
    <QueryWrapper>
      <RouterProvider router={router} />
    </QueryWrapper>,
  );
}

describe('ProductDetailPage', () => {
  beforeEach(() => {
    vi.mocked(catalogApi.getProduct).mockReset();
    vi.mocked(catalogApi.getReviews)
      .mockReset()
      .mockResolvedValue({ items: [], page: 1, pageSize: 10, totalItems: 0, totalPages: 0 });
    localStorage.clear();
    useCartStore.setState({ items: [], lastAdded: null, lastRemoved: null });
  });

  it('agrega al carrito y, al llegar al stock, avisa y deshabilita el botón', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue({ ...DETAIL, stock: 1 });
    const user = userEvent.setup();
    renderAt('/products/7');

    const button = await screen.findByRole('button', {
      name: 'Agregar al carrito',
    });
    expect(button).toBeEnabled();
    await user.click(button);

    expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 1 }]);
    expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument();
    expect(
      screen.getByRole('button', {
        name: 'Agregar una unidad de Ceviche clásico',
      }),
    ).toBeDisabled();
    expect(screen.getByText('Ya tienes todo el stock disponible en tu carrito')).toBeInTheDocument();
  });

  it('con datos del listado en caché el botón y el indicador ya reflejan disponibilidad y stock sin esperar al servidor', async () => {
    vi.mocked(catalogApi.getProduct).mockReturnValue(new Promise(() => {}));
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const listed: Product = {
      id: 7,
      name: 'Ceviche clásico',
      description: 'Pescado fresco con limón.',
      price: 32,
      rating: 4.5,
      imageUrl: 'http://m/a.jpg',
      available: true,
      stock: 4,
    };
    const cached: Page<Product> = {
      items: [listed],
      page: 1,
      pageSize: 18,
      totalItems: 1,
      totalPages: 1,
    };
    client.setQueryData(['catalog', 'products', 'ceviches', null, 1, 'name_asc'], cached);
    const router = createMemoryRouter([{ path: '/products/:id', element: <ProductDetailPage /> }], {
      initialEntries: ['/products/7'],
    });

    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('button', { name: 'Agregar al carrito' })).toBeEnabled();
    expect(screen.getByText('Disponible')).toBeInTheDocument();
  });

  it.each([
    ['agotado', { available: false }],
    ['stock 0', { available: true, stock: 0 }],
    ['sin confirmar', { available: null, stock: null }],
  ])('deja el botón deshabilitado con %s', async (_name, override) => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue({
      ...DETAIL,
      ...override,
    });
    renderAt('/products/7');

    expect(await screen.findByRole('button', { name: 'Agregar al carrito' })).toBeDisabled();
  });

  it('muestra imagen, nombre, categoría, precio, calificación y descripción', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
    renderAt('/products/7');

    const heading = await screen.findByRole('heading', {
      name: 'Ceviche clásico',
      level: 1,
    });
    expect(heading).toHaveFocus();
    expect(screen.getByText('Ceviches')).toBeInTheDocument();
    expect(screen.getByText('S/ 32.00')).toBeInTheDocument();
    expect(screen.getByLabelText('Calificación 4.5 de 5')).toBeInTheDocument();
    expect(screen.getByText('Pescado fresco con limón.')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Ceviche clásico' })).toHaveAttribute('src', 'http://m/a.jpg');
  });

  it('muestra "Disponible" y conserva el resto de datos cuando el plato está disponible', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
    renderAt('/products/7');

    expect(await screen.findByText('Disponible')).toBeInTheDocument();
    expect(screen.queryByText('Agotado')).not.toBeInTheDocument();
  });

  it('muestra "Agotado" sin ocultar nombre, precio ni descripción', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue({
      ...DETAIL,
      available: false,
    });
    renderAt('/products/7');

    expect(await screen.findByText('Agotado')).toBeInTheDocument();
    expect(screen.queryByText('Disponible')).not.toBeInTheDocument();
    expect(screen.getByRole('heading', { name: 'Ceviche clásico' })).toBeInTheDocument();
    expect(screen.getByText('S/ 32.00')).toBeInTheDocument();
    expect(screen.getByText('Pescado fresco con limón.')).toBeInTheDocument();
  });

  it('no muestra ningún estado mientras la disponibilidad no está confirmada', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue({
      ...DETAIL,
      available: null,
    });
    renderAt('/products/7');

    await screen.findByRole('heading', { name: 'Ceviche clásico' });
    expect(screen.queryByText('Disponible')).not.toBeInTheDocument();
    expect(screen.queryByText('Agotado')).not.toBeInTheDocument();
  });

  it('no muestra calificación cuando el plato no tiene', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue({
      ...DETAIL,
      rating: null,
    });
    renderAt('/products/7');

    await screen.findByRole('heading', { name: 'Ceviche clásico' });
    expect(screen.queryByLabelText(/calificación/i)).not.toBeInTheDocument();
  });

  it('"Volver" va al listado del que se vino, con página y orden', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
    renderAt({
      pathname: '/products/7',
      state: { from: '/ceviches?page=2&sort=price_desc' },
    });

    expect(await screen.findByRole('link', { name: 'Volver' })).toHaveAttribute(
      'href',
      '/ceviches?page=2&sort=price_desc',
    );
  });

  it('sin listado de origen pero con historial dentro de la app, "Volver" retrocede', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
    const user = userEvent.setup();
    const router = createMemoryRouter(
      [
        { path: '/search-results', element: <p>Resultados</p> },
        { path: '/products/:id', element: <ProductDetailPage /> },
      ],
      { initialEntries: ['/search-results', '/products/7'], initialIndex: 1 },
    );
    render(
      <QueryWrapper>
        <RouterProvider router={router} />
      </QueryWrapper>,
    );

    await user.click(await screen.findByRole('link', { name: 'Volver' }));

    expect(await screen.findByText('Resultados')).toBeInTheDocument();
  });

  it('con datos del carrito en caché el detalle pinta el plato de inmediato', async () => {
    vi.mocked(catalogApi.getProduct).mockReturnValue(new Promise(() => {}));
    const client = new QueryClient({
      defaultOptions: { queries: { retry: false } },
    });
    const listed: Product = {
      id: 7,
      name: 'Ceviche clásico',
      description: 'Pescado fresco con limón.',
      price: 32,
      rating: 4.5,
      imageUrl: 'http://m/a.jpg',
      available: true,
      stock: 4,
    };
    client.setQueryData(['catalog', 'cart-products', '7'], [listed]);
    const router = createMemoryRouter([{ path: '/products/:id', element: <ProductDetailPage /> }], {
      initialEntries: ['/products/7'],
    });

    render(
      <QueryClientProvider client={client}>
        <RouterProvider router={router} />
      </QueryClientProvider>,
    );

    expect(await screen.findByRole('heading', { name: 'Ceviche clásico' })).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeEnabled();
  });

  it('abre arriba de la página aunque el listado estuviera desplazado', () => {
    vi.mocked(catalogApi.getProduct).mockReturnValue(new Promise(() => {}));
    const scrollTo = vi.spyOn(window, 'scrollTo');
    renderAt('/products/7');

    expect(scrollTo).toHaveBeenCalledWith({ top: 0 });
    scrollTo.mockRestore();
  });

  it('sin listado de origen, "Volver" va a la categoría del plato', async () => {
    vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
    renderAt('/products/7');

    await screen.findByRole('heading', { name: 'Ceviche clásico' });
    expect(screen.getByRole('link', { name: 'Volver' })).toHaveAttribute('href', '/menu/ceviches');
  });

  it('muestra "No encontramos este plato" ante un 404', async () => {
    vi.mocked(catalogApi.getProduct).mockRejectedValue(
      new AxiosError('Not found', 'ERR_BAD_REQUEST', undefined, undefined, {
        status: 404,
      } as never),
    );
    renderAt('/products/999');

    expect(await screen.findByText('No encontramos este plato.')).toBeInTheDocument();
    expect(screen.getByRole('link', { name: 'Volver al catálogo' })).toHaveAttribute('href', '/menu');
  });

  it('con un id no numérico muestra el mismo mensaje sin llamar a la API', () => {
    renderAt('/products/abc');

    expect(screen.getByText('No encontramos este plato.')).toBeInTheDocument();
    expect(catalogApi.getProduct).not.toHaveBeenCalled();
  });

  it('muestra un error recuperable cuando falla la red', async () => {
    vi.mocked(catalogApi.getProduct).mockRejectedValue(new Error('network'));
    renderAt('/products/7');

    expect(await screen.findByText('No pudimos cargar el plato. Intenta de nuevo.')).toBeInTheDocument();
  });

  describe('cantidad', () => {
    const field = () => screen.findByRole('textbox', { name: 'Cantidad de Ceviche clásico' });

    it('fuera del carrito muestra stepper en 1 y el botón, y agrega la cantidad elegida', async () => {
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      const user = userEvent.setup();
      renderAt('/products/7');

      expect(await field()).toHaveValue('1');
      await user.click(
        screen.getByRole('button', {
          name: 'Agregar una unidad de Ceviche clásico',
        }),
      );
      await user.click(
        screen.getByRole('button', {
          name: 'Agregar una unidad de Ceviche clásico',
        }),
      );
      expect(useCartStore.getState().items).toEqual([]);

      await user.click(screen.getByRole('button', { name: 'Agregar al carrito' }));

      expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 3 }]);
      expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument();
      expect(await field()).toHaveValue('3');
    });

    it('"Comprar" va debajo de "Agregar", suma la cantidad elegida y lleva al carrito', async () => {
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      const user = userEvent.setup();
      renderAt('/products/7');

      await field();
      await user.click(screen.getByRole('button', { name: 'Agregar una unidad de Ceviche clásico' }));
      const [add, buy] = screen.getAllByRole('button', { name: /Agregar al carrito|Comprar/ });
      expect(add).toHaveTextContent('Agregar al carrito');
      expect(buy).toHaveTextContent('Comprar');

      await user.click(buy);

      expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 2 }]);
      expect(await screen.findByText('Pantalla del carrito')).toBeInTheDocument();
    });

    it('con el plato ya en el carrito "Comprar" no suma más y lleva al carrito', async () => {
      useCartStore.setState({ items: [{ productId: 7, quantity: 2 }] });
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      const user = userEvent.setup();
      renderAt('/products/7');

      await field();
      await user.click(screen.getByRole('button', { name: 'Comprar Ceviche clásico' }));

      expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 2 }]);
      expect(await screen.findByText('Pantalla del carrito')).toBeInTheDocument();
    });

    it('antes de agregar el mínimo es 1 y se recorta al stock', async () => {
      vi.mocked(catalogApi.getProduct).mockResolvedValue({
        ...DETAIL,
        stock: 4,
      });
      const user = userEvent.setup();
      renderAt('/products/7');
      const input = await field();

      expect(
        screen.getByRole('button', {
          name: 'Quitar una unidad de Ceviche clásico',
        }),
      ).toBeDisabled();
      await user.clear(input);
      await user.type(input, '0{Enter}');
      expect(input).toHaveValue('1');

      await user.clear(input);
      await user.type(input, '50{Enter}');
      expect(input).toHaveValue('4');
    });

    it('con el plato en el carrito muestra solo el stepper con su cantidad y no hay "Eliminar"', async () => {
      useCartStore.setState({ items: [{ productId: 7, quantity: 2 }] });
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      renderAt('/products/7');

      expect(await field()).toHaveValue('2');
      expect(screen.queryByRole('button', { name: 'Agregar al carrito' })).not.toBeInTheDocument();
      expect(screen.queryByRole('button', { name: /Eliminar/ })).not.toBeInTheDocument();
    });

    it('− hasta 0 quita el plato, avisa y devuelve stepper en 1 y botón', async () => {
      useCartStore.setState({ items: [{ productId: 7, quantity: 1 }] });
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      const user = userEvent.setup();
      renderAt('/products/7');

      await user.click(
        await screen.findByRole('button', {
          name: 'Quitar una unidad de Ceviche clásico',
        }),
      );

      expect(useCartStore.getState().items).toEqual([]);
      expect(useCartStore.getState().lastRemoved?.name).toBe('Ceviche clásico');
      expect(await field()).toHaveValue('1');
      expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeEnabled();
    });

    it('cambiar la cantidad en el carrito no avisa', async () => {
      useCartStore.setState({ items: [{ productId: 7, quantity: 1 }] });
      vi.mocked(catalogApi.getProduct).mockResolvedValue(DETAIL);
      const user = userEvent.setup();
      renderAt('/products/7');

      await user.click(
        await screen.findByRole('button', {
          name: 'Agregar una unidad de Ceviche clásico',
        }),
      );

      expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 2 }]);
      expect(useCartStore.getState().lastAdded).toBeNull();
      expect(useCartStore.getState().lastRemoved).toBeNull();
    });

    it('un plato agotado ya en el carrito deja + deshabilitado y − funcional', async () => {
      useCartStore.setState({ items: [{ productId: 7, quantity: 2 }] });
      vi.mocked(catalogApi.getProduct).mockResolvedValue({
        ...DETAIL,
        available: false,
      });
      const user = userEvent.setup();
      renderAt('/products/7');

      expect(
        await screen.findByRole('button', {
          name: 'Agregar una unidad de Ceviche clásico',
        }),
      ).toBeDisabled();
      await user.click(
        screen.getByRole('button', {
          name: 'Quitar una unidad de Ceviche clásico',
        }),
      );
      expect(useCartStore.getState().items).toEqual([{ productId: 7, quantity: 1 }]);
    });

    it('un plato agotado fuera del carrito deja stepper y botón deshabilitados', async () => {
      vi.mocked(catalogApi.getProduct).mockResolvedValue({
        ...DETAIL,
        available: false,
      });
      renderAt('/products/7');

      expect(await field()).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Agregar al carrito' })).toBeDisabled();
      expect(screen.getByRole('button', { name: 'Comprar Ceviche clásico' })).toBeDisabled();
    });
  });
});
