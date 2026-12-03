import { Link, useLocation, useViewTransitionState } from 'react-router-dom';
import { IconButton } from '@/components/icon-button';
import { QuantityStepper } from '@/features/carrito/components/quantity-stepper';
import { quantityCap, useCartStore } from '@/features/carrito/cart-store';
import { DishImage } from '@/features/catalogo/components/dish-image';
import { AvailabilityBadge } from '@/features/catalogo/components/availability-badge';
import { formatPrice } from '@/features/catalogo/format';
import { rememberScroll } from '@/features/catalogo/scroll-memory';
import { sharedName } from '@/features/catalogo/transition-names';
import type { Product } from '@/features/catalogo/catalog-api';
import { TrashIcon } from '@/components/icons/trash-icon';
import { useFadeOut } from '@/lib/use-fade-out';

export function CartItemRow({
  product,
  quantity,
  onRemoved,
}: {
  product: Product;
  quantity: number;
  onRemoved?: () => void;
}) {
  const setQuantity = useCartStore((state) => state.setQuantity);
  const remove = useCartStore((state) => state.remove);
  const purchasable = {
    id: product.id,
    name: product.name,
    available: product.available,
    stock: product.stock,
  };

  const { leaving, start: fadeOut } = useFadeOut();

  function change(next: number) {
    if (leaving) return;
    if (next <= 0) {
      fadeOut(() => {
        remove(product.id, product.name);
        onRemoved?.();
      });
    } else {
      setQuantity(purchasable, next);
    }
  }

  const location = useLocation();
  const to = `/products/${product.id}`;
  // Only the row involved in the navigation gets the shared names, so they never repeat in the list
  const transitioning = useViewTransitionState(to);
  const linkProps = {
    to,
    state: { from: location.pathname },
    viewTransition: true,
    onClick: () => rememberScroll(location.pathname, window.scrollY),
  };

  return (
    <li
      className={`flex items-stretch gap-3 rounded-lg border border-border bg-surface p-3 shadow-sm md:items-center md:gap-4 md:p-4 transition-opacity duration-250 ease-out ${leaving ? 'pointer-events-none opacity-0' : 'opacity-100'}`}
    >
      {/* The name link is the accessible one; the image link only widens the click target. On mobile the square image
          spans the full height of both rows (stretched height, width from the 1:1 ratio), capped so a long sold-out
          notice can't widen it and squeeze the name */}
      <Link
        {...linkProps}
        tabIndex={-1}
        aria-hidden="true"
        className="aspect-square max-w-24 flex-none self-stretch md:size-20 md:max-w-none md:self-auto"
      >
        <DishImage
          src={product.imageUrl}
          alt={product.name}
          style={sharedName('image', transitioning)}
          className="h-full w-full rounded-md bg-surface-celeste object-cover"
        />
      </Link>
      <div className="flex min-w-0 flex-1 flex-col gap-3 md:flex-row md:items-center md:gap-4">
        <div className="flex min-w-0 flex-1 flex-col gap-1">
          <Link
            {...linkProps}
            style={sharedName('name', transitioning)}
            className="w-fit rounded-sm font-display text-title-sm text-ink hover:underline focus-visible:shadow-focus focus-visible:outline-none"
          >
            {product.name}
          </Link>
          <span style={sharedName('price', transitioning)} className="w-fit text-body text-ink-muted">
            {formatPrice(product.price)}
          </span>
          {!product.available ? (
            <div className="flex flex-wrap items-center gap-2">
              <AvailabilityBadge available={false} />
              <span className="text-body-sm text-error-text">Este plato está agotado. Quítalo o elige otro de la carta.</span>
            </div>
          ) : null}
        </div>
        <div className="flex flex-wrap items-center justify-end gap-2 md:flex-none md:flex-nowrap md:gap-3">
          <QuantityStepper
            value={quantity}
            min={0}
            max={quantityCap(purchasable, quantity)}
            label={product.name}
            compact
            style={sharedName('stepper', transitioning)}
            onChange={change}
          />
          <IconButton
            type="button"
            variant="secondary"
            aria-label={`Eliminar ${product.name} del carrito`}
            onClick={() => change(0)}
            className="max-md:h-8 max-md:min-h-8 max-md:w-8"
          >
            <TrashIcon className="h-4 w-4 md:h-5 md:w-5" />
          </IconButton>
        </div>
      </div>
    </li>
  );
}
