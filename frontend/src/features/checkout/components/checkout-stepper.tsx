export type CheckoutStepId = 'cart' | 'login' | 'delivery' | 'payment' | 'done';

export const CHECKOUT_STEPS: ReadonlyArray<{ id: CheckoutStepId; title: string; description: string }> = [
  { id: 'cart', title: 'Carrito', description: 'Revisa tus productos' },
  { id: 'login', title: 'Ingreso', description: 'Ingresa a tu cuenta' },
  { id: 'delivery', title: 'Entrega', description: 'Elige dónde recibir tu pedido' },
  { id: 'payment', title: 'Pago', description: 'Elige cómo vas a pagar' },
  { id: 'done', title: '¡Listo!', description: 'Revisa el detalle de tu pedido' },
];

interface CheckoutStepperProps {
  currentStep: CheckoutStepId;
  isAuthenticated: boolean;
}

export function CheckoutStepper({ currentStep, isAuthenticated }: CheckoutStepperProps) {
  const steps = CHECKOUT_STEPS.filter((step) => !(isAuthenticated && step.id === 'login'));

  return (
    <nav aria-label="Pasos de la compra" className="rounded-lg border border-border bg-surface p-4 shadow-sm md:p-6">
      <ol className="flex items-start">
        {steps.map((step, index) => {
          const isCurrent = step.id === currentStep;
          return (
            <li
              key={step.id}
              aria-current={isCurrent ? 'step' : undefined}
              className="relative flex min-w-0 flex-1 flex-col items-center gap-1.5 px-0.5 text-center md:gap-2 md:px-0"
            >
              {index > 0 ? (
                <span aria-hidden="true" className="absolute top-4 right-1/2 left-[-50%] -z-0 h-0.5 bg-border md:top-5" />
              ) : null}
              <span
                className={`relative z-10 flex size-8 items-center justify-center rounded-full font-display text-label md:size-10 md:text-title-sm ${
                  isCurrent ? 'bg-action text-on-action' : 'bg-surface-disabled text-ink'
                }`}
              >
                {index + 1}
              </span>
<span className="text-caption text-ink md:text-body md:font-bold">{step.title}</span>
              <span className="hidden text-body-sm text-ink-muted md:block">{step.description}</span>
            </li>
          );
        })}
      </ol>
    </nav>
  );
}
