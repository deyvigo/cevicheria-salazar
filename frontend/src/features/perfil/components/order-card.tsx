import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/button';
import { Card } from '@/components/card';
import { formatPrice } from '@/features/catalogo/format';
import { CancelOrderDialog } from '@/features/perfil/components/cancel-order-dialog';
import { DeliveryProgress } from '@/features/perfil/components/delivery-progress';
import { NegativeStatusNotice } from '@/features/perfil/components/negative-status-notice';
import { customerMessage, isNegativeStatus } from '@/features/perfil/delivery-status';
import type { OrderSummary } from '@/features/perfil/order-api';

const dateFormat = new Intl.DateTimeFormat('es-PE', { dateStyle: 'medium', timeZone: 'America/Lima' });

export function orderTitle(names: string[]): string {
  if (names.length === 0) return 'Pedido';
  if (names.length === 1) return names[0];
  if (names.length === 2) return `${names[0]} y ${names[1]}`;
  return `${names[0]}, ${names[1]} y ${names.length - 2} más`;
}

export function OrderCard({ order, page = 1 }: { order: OrderSummary; page?: number }) {
  const [cancelling, setCancelling] = useState(false);
  const negative = isNegativeStatus(order.deliveryStatus);
  const cancellable = order.deliveryStatus === 'PENDIENTE';

  return (
    // Areas instead of plain columns: on mobile the price shares the first row with the title and the cancel button
    // drops to its own full-width row; on desktop the three columns stay as before
    <Card
      className={`relative grid items-center gap-x-4 gap-y-3 grid-cols-[1fr_auto] sm:grid-cols-[1fr_auto_1fr] sm:gap-y-2 ${
        cancellable
          ? "[grid-template-areas:'title_price'_'progress_progress'_'cancel_cancel'] sm:[grid-template-areas:'title_progress_price'_'title_progress_cancel']"
          : "[grid-template-areas:'title_price'_'progress_progress'] sm:[grid-template-areas:'title_progress_price']"
      }`}
    >
      <div className="min-w-0 self-start [grid-area:title] sm:self-center">
        <h2 className="font-display text-ink line-clamp-2 text-title-sm break-words">
          <Link
            to={`/perfil/mis-pedidos/${order.id}`}
            state={{ page }}
            className="after:absolute after:inset-0 after:rounded-lg focus-visible:outline-none focus-visible:after:shadow-focus"
          >
            {orderTitle(order.itemNames)}
            <span className="sr-only"> (ver detalle del pedido {order.code})</span>
          </Link>
        </h2>
        <p className="text-body-sm text-ink-muted">{order.code}</p>
      </div>
      <div className="w-full [grid-area:progress] sm:max-w-44 sm:justify-self-center">
        {negative ? (
          <NegativeStatusNotice
            status={order.deliveryStatus}
            type={order.deliveryType}
            reason={order.deliveryReason}
            refundStatus={order.refundStatus}
          />
        ) : (
          <>
            <DeliveryProgress status={order.deliveryStatus} type={order.deliveryType} />
            <p className="mt-1.5 text-center text-body-sm text-ink-muted">
              {customerMessage(order.deliveryStatus, order.deliveryType)}
            </p>
          </>
        )}
      </div>
      <div className={`self-start text-right [grid-area:price] ${cancellable ? 'sm:self-end' : 'sm:self-center'}`}>
        <p className="font-display text-ink text-price">{formatPrice(order.total)}</p>
        <p className="text-body-sm text-ink-muted">{dateFormat.format(new Date(order.purchasedAt))}</p>
      </div>
      {cancellable ? (
        <Button
          variant="outline"
          className="relative z-10 w-full [grid-area:cancel] sm:w-auto sm:self-start sm:justify-self-end"
          onClick={() => setCancelling(true)}
        >
          Cancelar pedido
        </Button>
      ) : null}
      <CancelOrderDialog order={cancelling ? order : null} onClose={() => setCancelling(false)} />
    </Card>
  );
}
