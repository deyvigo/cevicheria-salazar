import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button } from '@/components/button';
import { Input } from '@/components/input';
import { useAuth } from '@/context/auth-context';
import { useCartStore } from '@/features/carrito/cart-store';
import { OrderSummary } from '@/features/carrito/components/order-summary';
import { computeOrderSummary } from '@/features/carrito/order-summary';
import { useCartProducts } from '@/features/carrito/use-cart-products';
import { AddressOptionList } from '@/features/checkout/components/address-option-list';
import { CheckoutStepper } from '@/features/checkout/components/checkout-stepper';
import { CoverageNotice } from '@/features/checkout/components/coverage-notice';
import { DeliveryTypeSelector } from '@/features/checkout/components/delivery-type-selector';
import { useCheckoutStore } from '@/features/checkout/checkout-store';
import { useDeliveryCost } from '@/features/checkout/use-delivery-cost';
import { AddressDialog } from '@/features/perfil/components/address-dialog';
import { useAddresses } from '@/features/perfil/use-addresses';
import { useScrollToTop } from '@/features/checkout/use-scroll-to-top';

const PHONE_PATTERN = /^9[0-9]{8}$/;

export function DeliveryStepPage() {
  useScrollToTop();
  const { user } = useAuth();
  const navigate = useNavigate();
  const items = useCartStore((state) => state.items);
  const deliveryType = useCheckoutStore((state) => state.deliveryType);
  const setDeliveryType = useCheckoutStore((state) => state.setDeliveryType);
  const selectedAddressId = useCheckoutStore((state) => state.selectedAddressId);
  const selectAddress = useCheckoutStore((state) => state.selectAddress);
  const contactPhone = useCheckoutStore((state) => state.contactPhone);
  const setContactPhone = useCheckoutStore((state) => state.setContactPhone);
  const startedAsVisitor = useCheckoutStore((state) => state.startedAsVisitor);
  const [dialogOpen, setDialogOpen] = useState(false);

  const isDelivery = deliveryType === 'delivery';
  const addresses = useAddresses();
  const cost = useDeliveryCost(selectedAddressId, isDelivery);

  const ids = items.map((item) => item.productId).sort((a, b) => a - b);
  const products = useCartProducts(ids);
  const productsById = new Map((products.data ?? []).map((product) => [product.id, product]));
  const summary = computeOrderSummary(items, productsById);

  // A deleted address can't stay selected
  const loadedAddresses = addresses.data;
  useEffect(() => {
    if (loadedAddresses && selectedAddressId !== null && !loadedAddresses.some((a) => a.id === selectedAddressId)) {
      selectAddress(null);
    }
  }, [loadedAddresses, selectedAddressId, selectAddress]);

  const hasSelection = isDelivery && selectedAddressId !== null;
  let delivery: number | 'loading' = 0;
  if (hasSelection) {
    delivery = cost.data ? cost.data.price : 'loading';
  }
  const notCovered = hasSelection && cost.data?.covered === false;
  const phoneValue = contactPhone ?? user?.phone ?? '';
  const phoneValid = PHONE_PATTERN.test(phoneValue.trim());
  const canContinue = phoneValid && (!isDelivery || (hasSelection && cost.data?.covered === true));

  return (
    <main className="mx-auto flex w-full max-w-5xl flex-col gap-6 px-6 py-6 md:py-8">
      <h1 className="font-display text-title-lg text-ink">Entrega</h1>
      <CheckoutStepper currentStep="delivery" isAuthenticated={user !== null && !startedAsVisitor} />
      <div className="grid items-start gap-6 md:grid-cols-[1fr_20rem]">
        <div className="flex flex-col gap-4">
          <DeliveryTypeSelector value={deliveryType} onChange={setDeliveryType} />
          {isDelivery ? (
            <h2 className="font-display text-title-md text-ink">Mis direcciones</h2>
          ) : null}
          {isDelivery ? (
            <AddressOptionList
              addresses={loadedAddresses}
              isPending={addresses.isPending}
              isError={addresses.isError}
              selectedId={selectedAddressId}
              onSelect={selectAddress}
              onAdd={() => setDialogOpen(true)}
              onRetry={() => void addresses.refetch()}
            />
          ) : null}
          {hasSelection && cost.isError ? (
            <div role="alert" className="flex flex-col items-start gap-3">
              <p className="text-body text-ink-muted">No pudimos calcular el costo de delivery.</p>
              <Button variant="secondary" onClick={() => void cost.refetch()}>
                Reintentar
              </Button>
            </div>
          ) : null}
          {notCovered ? <CoverageNotice /> : null}
          <h2 className="font-display text-title-md text-ink">Contacto</h2>
          <Input
            label="Número de contacto"
            name="contactPhone"
            type="tel"
            inputMode="numeric"
            maxLength={9}
            placeholder="987654321"
            hint="Te llamaremos a este número si hay algún problema con tu pedido."
            error={phoneValue.trim() !== '' && !phoneValid ? 'Ingresa un teléfono de 9 dígitos que empiece con 9.' : undefined}
            value={phoneValue}
            onChange={(event) => setContactPhone(event.target.value)}
          />
        </div>
        <aside className="border-t border-border pt-6 md:sticky md:top-24 md:border-t-0 md:border-l md:pt-0 md:pl-6">
          <OrderSummary summary={summary} delivery={delivery}>
            <div className="flex flex-col gap-3">
              <Button className="w-full" disabled={!canContinue} onClick={() => void navigate('/checkout/pago')}>
                Continuar
              </Button>
              <Link
                to="/cart"
                className="text-center text-button text-ink underline focus-visible:shadow-focus focus-visible:outline-none"
              >
                Volver al carrito
              </Link>
            </div>
          </OrderSummary>
        </aside>
      </div>
      <AddressDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        onSaved={(_message, saved) => {
          setDialogOpen(false);
          selectAddress(saved.id);
        }}
      />
    </main>
  );
}
