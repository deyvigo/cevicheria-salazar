import type { Product } from '@/features/catalogo/catalog-api';
import { ProductCard } from '@/features/catalogo/components/product-card';
import { useMediaQuery } from '@/lib/use-media-query';

export function ProductGrid({ products, isLoading }: { products: Product[]; isLoading?: boolean }) {
  const wide = useMediaQuery('(min-width: 768px)');

  if (isLoading) {
    return (
      <div aria-busy="true" className="grid grid-cols-2 gap-3 md:grid-cols-3">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="aspect-[4/5] animate-pulse rounded-lg bg-surface-celeste" />
        ))}
      </div>
    );
  }

  if (products.length === 0) {
    return <p className="py-12 text-center text-body text-ink-muted">No se encontraron productos.</p>;
  }

  if (!wide) {
    // Cards of different heights leave gaps in a row-based grid, so on mobile they are dealt alternately into two stacks,
    // which keeps the left-to-right reading order and lets each card sit right under the previous one
    const stacks = [products.filter((_, index) => index % 2 === 0), products.filter((_, index) => index % 2 === 1)];
    return (
      <div className="flex items-start gap-3">
        {stacks.map((stack, index) => (
          <ul key={index} className="flex min-w-0 flex-1 flex-col gap-3">
            {stack.map((product) => (
              <li key={product.id}>
                <ProductCard product={product} />
              </li>
            ))}
          </ul>
        ))}
      </div>
    );
  }

  return (
    <ul className="grid grid-cols-3 gap-3">
      {products.map((product) => (
        <li key={product.id}>
          <ProductCard product={product} />
        </li>
      ))}
    </ul>
  );
}
