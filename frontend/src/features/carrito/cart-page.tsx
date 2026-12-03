import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate, useNavigationType, useSearchParams } from 'react-router-dom';
import { Button } from '@/components/button';
import { Notification } from '@/components/notification';
import { useAuth } from '@/context/auth-context';
import { CartItemRow } from '@/features/carrito/components/cart-item-row';
import { OrderSummary } from '@/features/carrito/components/order-summary';
import { ShareButton } from '@/features/carrito/components/share-button';
import { useCartStore } from '@/features/carrito/cart-store';
import { decodeCart } from '@/features/carrito/share-code';
import { useCartDetails } from '@/features/carrito/use-cart-details';
import { takeScroll } from '@/features/catalogo/scroll-memory';
import { useCheckoutStore } from '@/features/checkout/checkout-store';
import { CheckoutStepper } from '@/features/checkout/components/checkout-stepper';
import { NOTICE_POSITION } from '@/components/notice-position';

type SharedNotice = 'loaded' | 'invalid' | null;

export function CartPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const { user, isLoading: isAuthLoading } = useAuth();
  const navigate = useNavigate();
  const enterCheckout = useCheckoutStore((state) => state.enter);
  const resetCheckout = useCheckoutStore((state) => state.reset);
  const items = useCartStore((state) => state.items);
  const importItems = useCartStore((state) => state.importItems);
  const code = searchParams.get('c');
  // Read once on arrival: the code is removed from the URL right after, so it can't be re-derived from it
  const [sharedNotice, setSharedNotice] = useState<SharedNotice>(() =>
    code === null ? null : decodeCart(code).ok ? 'loaded' : 'invalid',
  );

  useEffect(() => {
    if (code === null) return;
    const decoded = decodeCart(code);
    if (decoded.ok) importItems(decoded.items);
    // Drop the code so reloading or going back doesn't import it again
    const next = new URLSearchParams(searchParams);
    next.delete('c');
    setSearchParams(next, { replace: true });
  }, [code, importItems, searchParams, setSearchParams]);

  // Back from a later step starts the checkout over, so forward can't skip the cart
  useEffect(() => {
    resetCheckout();
  }, [resetCheckout]);

  function continueToCheckout() {
    enterCheckout(user === null);
    if (user === null) {
      navigate('/iniciar-sesion', { state: { from: '/checkout/direcciones' } });
      return;
    }
    navigate('/checkout/direcciones');
  }

  const { query, productsById, summary } = useCartDetails();

  // Coming back from a dish: put the list where it was once the rows exist, before paint
  const location = useLocation();
  const navigationType = useNavigationType();
  const isReturn =
    navigationType === 'POP' || (location.state as { restoreScroll?: boolean } | null)?.restoreScroll === true;
  const restoredFor = useRef<string | null>(null);
  useLayoutEffect(() => {
    if (!query.data || query.isPlaceholderData || restoredFor.current === location.key) return;
    restoredFor.current = location.key;
    if (!isReturn) return;
    const y = takeScroll(location.pathname);
    if (y !== null) window.scrollTo({ top: y });
  }, [query.data, query.isPlaceholderData, location.key, location.pathname, isReturn]);

  // The removed row takes the focus with it, so park it on the title
  const titleRef = useRef<HTMLHeadingElement>(null);

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-6 md:py-8">
      {sharedNotice ? (
        <div className={NOTICE_POSITION}>
          <Notification
            variant={sharedNotice === 'loaded' ? 'success' : 'error'}
            title={
              sharedNotice === 'loaded'
                ? 'Cargamos el carrito que te compartieron'
                : 'No pudimos leer el carrito compartido'
            }
            onClose={() => setSharedNotice(null)}
          />
        </div>
      ) : null}

      <div className="flex items-start justify-between gap-4">
        <h1
          ref={titleRef}
          tabIndex={-1}
          className="font-display text-title-lg text-ink focus:outline-none"
        >
          Tu carrito
        </h1>
        {items.length > 0 ? <ShareButton items={items} /> : null}
      </div>

      {items.length === 0 ? (
        <div className="flex flex-col items-center gap-4 py-12">
          <p className="text-body text-ink-muted">Tu carrito está vacío.</p>
          <Link
            to="/menu"
            className="text-button text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
          >
            Ver la carta
          </Link>
        </div>
      ) : query.isError ? (
        <div role="alert" className="flex flex-col items-center gap-4 py-12">
          <p className="text-body text-ink-muted">No pudimos cargar tu carrito.</p>
          <Button variant="secondary" onClick={() => void query.refetch()}>
            Reintentar
          </Button>
        </div>
      ) : (
        <>
          {isAuthLoading ? null : <CheckoutStepper currentStep="cart" isAuthenticated={user !== null} />}
          <div className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
            <div className="flex flex-col gap-4">
              <h2 className="font-display text-title-md text-ink">Productos</h2>
              <ul aria-busy={query.isPending} className="flex flex-col gap-3">
                {items.map((item) => {
                  const product = productsById.get(item.productId);
                  if (!product) {
                    return query.isPending ? (
                      <li key={item.productId} className="h-28 animate-pulse rounded-lg bg-surface-celeste" />
                    ) : null;
                  }
                  return (
                    <CartItemRow
                      key={item.productId}
                      product={product}
                      quantity={item.quantity}
                      onRemoved={() => titleRef.current?.focus()}
                    />
                  );
                })}
              </ul>
            </div>
            <aside className="border-t border-border pt-6 md:sticky md:top-24 md:border-t-0 md:border-l md:pt-0 md:pl-6">
              <OrderSummary summary={summary}>
                <Button className="w-full" disabled={summary === null} onClick={continueToCheckout}>
                  Continuar
                </Button>
              </OrderSummary>
            </aside>
          </div>
        </>
      )}
    </main>
  );
}
