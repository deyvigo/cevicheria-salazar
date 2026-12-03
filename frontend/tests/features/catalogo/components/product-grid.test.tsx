import { render, screen, within } from '@testing-library/react';
import { RouterProvider, createMemoryRouter } from 'react-router-dom';
import { describe, expect, it, vi } from 'vitest';
import { ProductGrid } from '@/features/catalogo/components/product-grid';

const PRODUCTS = [
  {
    id: 1,
    name: 'Ceviche clásico',
    description: '',
    price: 32,
    rating: null,
    imageUrl: null,
    available: true,
    stock: 10,
  },
  { id: 2, name: 'Ceviche mixto', description: '', price: 35, rating: 4, imageUrl: null, available: true, stock: 10 },
];

function renderGrid(props: Parameters<typeof ProductGrid>[0]) {
  const router = createMemoryRouter([{ path: '/', element: <ProductGrid {...props} /> }]);
  return render(<RouterProvider router={router} />);
}

describe('ProductGrid', () => {
  it('muestra una tarjeta por plato', () => {
    renderGrid({ products: PRODUCTS });

    expect(screen.getAllByRole('listitem')).toHaveLength(2);
  });

  it('muestra "No se encontraron productos" cuando no hay platos', () => {
    renderGrid({ products: [] });

    expect(screen.getByText('No se encontraron productos.')).toBeInTheDocument();
  });

  it('no muestra el mensaje vacío mientras carga', () => {
    renderGrid({ products: [], isLoading: true });

    expect(screen.queryByText('No se encontraron productos.')).not.toBeInTheDocument();
  });

  it('usa tres columnas desde md y dos columnas al cargar', () => {
    const { container, rerender } = renderGrid({ products: PRODUCTS });
    expect(screen.getByRole('list')).toHaveClass('grid-cols-3');

    rerender(<RouterProvider router={createMemoryRouter([{ path: '/', element: <ProductGrid products={[]} isLoading /> }])} />);
    expect(container.querySelector('[aria-busy="true"]')).toHaveClass('grid-cols-2', 'md:grid-cols-3');
  });

  it('en móvil reparte los platos alternando entre dos columnas, para leerlos de izquierda a derecha', () => {
    window.matchMedia = vi.fn().mockReturnValue({ matches: false, addEventListener: vi.fn(), removeEventListener: vi.fn() });
    const products = [1, 2, 3, 4, 5].map((id) => ({ ...PRODUCTS[0], id, name: `Plato ${id}` }));

    renderGrid({ products });

    const [left, right] = screen.getAllByRole('list');
    expect(within(left).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Plato 1', 'Plato 3', 'Plato 5']);
    expect(within(right).getAllByRole('heading').map((h) => h.textContent)).toEqual(['Plato 2', 'Plato 4']);
    // @ts-expect-error restoring the jsdom default, which has no matchMedia
    delete window.matchMedia;
  });
});
