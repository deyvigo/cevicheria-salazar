import { Link, useLocation, useViewTransitionState } from 'react-router-dom';
import { Card } from '@/components/card';
import { AddToCartButton } from '@/features/carrito/components/add-to-cart-button';
import { BuyNowButton } from '@/features/carrito/components/buy-now-button';
import type { Product } from '@/features/catalogo/catalog-api';
import { StarIcon } from '@/features/catalogo/components/star-icon';
import { DishImage } from '@/features/catalogo/components/dish-image';
import { formatPrice } from '@/features/catalogo/format';
import { rememberScroll } from '@/features/catalogo/scroll-memory';
import { sharedName } from '@/features/catalogo/transition-names';

export function ProductCard({ product }: { product: Product }) {
  const location = useLocation();
  const to = `/products/${product.id}`;
  // Only the card involved in the navigation gets the shared names, so they never repeat in the grid
  const transitioning = useViewTransitionState(to);
  const addable = { id: product.id, name: product.name, available: product.available, stock: product.stock };

  return (
    // The buttons are siblings of the link, not children: a button inside an anchor is invalid and would also navigate.
    // The link covers the whole card through its ::after so the buttons sit in normal flow and the card fits its content
    <Card className="relative flex flex-col gap-3">
      <Link
        to={to}
        state={{ from: location.pathname + location.search }}
        viewTransition
        onClick={() => rememberScroll(location.pathname + location.search, window.scrollY)}
        className="flex flex-col gap-3 rounded-lg after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:shadow-focus"
      >
        <DishImage
          src={product.imageUrl}
          alt={product.name}
          style={sharedName('image', transitioning)}
          className="aspect-square w-full rounded-md bg-surface-celeste object-cover"
        />
        <div className="flex flex-col gap-1">
          <h3
            style={sharedName('name', transitioning)}
            className="w-fit font-display text-label text-ink md:text-title-sm"
          >
            {product.name}
          </h3>
          <div className="flex items-center justify-between">
            <span
              style={sharedName('price', transitioning)}
              className="font-display text-label text-ink md:text-price"
            >
              {formatPrice(product.price)}
            </span>
            {product.rating !== null ? (
              <span className="flex items-center gap-1 text-body-sm leading-none text-ink-muted">
                <StarIcon className="h-4 w-4" />
                {/* Trim to cap height so the digits are optically centered against the star, not the line box */}
                <span
                  aria-label={`Calificación ${product.rating.toFixed(1)} de 5`}
                  className="[text-box:trim-both_cap_alphabetic]"
                >
                  {product.rating.toFixed(1)}
                </span>
              </span>
            ) : null}
          </div>
        </div>
      </Link>
      <div className="relative z-10 flex flex-col gap-2 md:flex-row">
        <AddToCartButton
          product={addable}
          label="Agregar"
          variant="outline"
          style={sharedName('cta', transitioning)}
          className="flex-1 px-3 max-md:text-label!"
        />
        <BuyNowButton
          product={addable}
          style={sharedName('buy', transitioning)}
          className="flex-1 px-3 max-md:text-label!"
        />
      </div>
    </Card>
  );
}
