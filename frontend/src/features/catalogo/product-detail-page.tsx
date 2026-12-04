import axios from 'axios';
import { useCallback, useLayoutEffect } from 'react';
import { Link, useLocation, useNavigate, useParams, useViewTransitionState } from 'react-router-dom';
import { ProductPurchase } from '@/features/carrito/components/product-purchase';
import { AvailabilityBadge } from '@/features/catalogo/components/availability-badge';
import { FractionalStars } from '@/features/catalogo/components/fractional-stars';
import { ReviewsSection } from '@/features/catalogo/components/reviews-section';
import { ProductGallery } from '@/features/catalogo/components/product-gallery';
import { formatPrice } from '@/features/catalogo/format';
import { sharedName } from '@/features/catalogo/transition-names';
import { useProduct } from '@/features/catalogo/use-catalog-queries';
import { ChevronLeftIcon } from '@/components/icons/chevron-left-icon';

function parseId(raw: string | undefined): number | null {
  return raw && /^[1-9]\d{0,15}$/.test(raw) ? Number(raw) : null;
}

export function ProductDetailPage() {
  const { id: rawId } = useParams();
  const id = parseId(rawId);
  const location = useLocation();
  const transitioning = useViewTransitionState(`/products/${rawId ?? ''}`);
  const query = useProduct(id);
  const product = query.data;
  const focusHeading = useCallback((element: HTMLHeadingElement | null) => {
    element?.focus({ preventScroll: true });
  }, []);

  // Instant and before paint: the router keeps the menu's scroll, and the view transition snapshots the new page right away
  useLayoutEffect(() => {
    window.scrollTo({ top: 0 });
  }, [location.key]);

  const navigate = useNavigate();
  const from = (location.state as { from?: string } | null)?.from;
  // No explicit origin, but we got here by navigating inside the app: go back in history instead of guessing the category
  const goBackInHistory = from === undefined && location.key !== 'default';
  const backTo = from ?? (product?.category ? `/menu/${product.category.slug}` : '/menu');
  const notFound = id === null || (axios.isAxiosError(query.error) && query.error.response?.status === 404);

  if (notFound) {
    return (
      <main className="mx-auto flex w-full max-w-6xl flex-col items-center gap-4 px-6 py-12">
        <p role="alert" className="text-body text-ink-muted">
          No encontramos este plato.
        </p>
        <Link
          to="/menu"
          className="text-button text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
        >
          Volver al catálogo
        </Link>
      </main>
    );
  }

  if (query.isError) {
    return (
      <main className="mx-auto w-full max-w-6xl px-6 py-12">
        <p role="alert" className="text-center text-body text-ink-muted">
          No pudimos cargar el plato. Intenta de nuevo.
        </p>
      </main>
    );
  }

  return (
    <main className="mx-auto w-full max-w-6xl px-6 py-4 md:py-6">
      <Link
        to={backTo}
        state={{ restoreScroll: true }}
        viewTransition
        onClick={(event) => {
          if (!goBackInHistory) return;
          event.preventDefault();
          navigate(-1);
        }}
        className="mb-2 inline-flex min-h-12 items-center gap-1 rounded-md text-button text-ink focus-visible:shadow-focus focus-visible:outline-none"
      >
        <ChevronLeftIcon strokeWidth={2.5} />
        <span className="underline">Volver</span>
      </Link>
      {!product ? (
        <div aria-busy="true" className="grid gap-6 md:grid-cols-[3fr_2fr] md:gap-8">
          <div className="aspect-square animate-pulse rounded-lg bg-surface-celeste" />
          <div className="h-48 animate-pulse rounded-lg bg-surface-celeste" />
        </div>
      ) : (
        <div className="grid gap-6 md:grid-cols-[3fr_2fr] md:gap-8">
          <ProductGallery images={product.images} name={product.name} transitioning={transitioning} />
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between gap-3">
              {/* Always reserve the line: the list placeholder has no category, and it arriving late would push the title down */}
              <p className="h-6 text-body text-ink-muted">{product.category?.name}</p>
              <AvailabilityBadge available={product.available} />
            </div>
            <h1
              ref={focusHeading}
              tabIndex={-1}
              style={sharedName('name', transitioning)}
              className="w-fit font-display text-title-lg text-ink focus:outline-none"
            >
              {product.name}
            </h1>
            {product.rating !== null ? (
              <span className="flex items-center gap-2 text-body text-ink-muted">
                <FractionalStars rating={product.rating} className="h-5 w-5" />
                <span aria-label={`Calificación ${product.rating.toFixed(1)} de 5`}>{product.rating.toFixed(1)}</span>
              </span>
            ) : null}
            <p
              style={sharedName('price', transitioning)}
              className="w-fit font-display text-price text-ink"
            >
              {formatPrice(product.price)}
            </p>
            <p className="text-body whitespace-pre-line text-ink">{product.description}</p>
            {/* Pinned to the bottom of the column, level with the thumbnails; on mobile it simply follows the description */}
            <div className="mt-2 md:mt-auto">
              <ProductPurchase
                product={product}
                ctaStyle={sharedName('cta', transitioning)}
                buyStyle={sharedName('buy', transitioning)}
                stepperStyle={sharedName('stepper', transitioning)}
              />
            </div>
          </div>
        </div>
      )}
      {product && id !== null ? (
        <ReviewsSection productId={id} rating={product.rating} reviewCount={product.reviewCount} />
      ) : null}
    </main>
  );
}
