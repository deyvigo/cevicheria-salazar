import { useState } from 'react';
import { BUSINESS_INFO, type BusinessInfo } from '@/lib/business-info';

interface FooterProps {
  info?: BusinessInfo;
}

export function Footer({ info = BUSINESS_INFO }: FooterProps) {
  const [year] = useState(() => new Date().getFullYear());
  const details = [
    { label: 'Razón social', value: info.legalName },
    { label: 'RUC', value: info.ruc },
    { label: 'Dirección', value: info.address },
    { label: 'Teléfono', value: info.phone },
    { label: 'Horario de atención', value: info.hours },
  ].filter((detail) => detail.value);

  return (
    <footer className="mt-auto border-t border-border bg-surface-celeste px-6 py-8">
      <div className="mx-auto grid w-full max-w-5xl gap-8 md:grid-cols-2">
        <section aria-labelledby="footer-about">
          <h2 id="footer-about" className="font-display text-title-sm text-ink">
            Sobre nosotros
          </h2>
          <p className="mt-2 text-body text-ink-muted">{info.about}</p>
        </section>
        {details.length > 0 && (
          <section aria-labelledby="footer-business">
            <h2
              id="footer-business"
              className="font-display text-title-sm text-ink"
            >
              Datos del negocio
            </h2>
            <dl className="mt-2 flex flex-col gap-1 text-body-sm">
              {details.map((detail) => (
                <div key={detail.label} className="flex flex-wrap gap-x-2">
                  <dt className="text-ink-muted">{detail.label}:</dt>
                  <dd className="text-ink">{detail.value}</dd>
                </div>
              ))}
            </dl>
          </section>
        )}
      </div>
      <p className="mx-auto mt-8 w-full max-w-5xl border-t border-border pt-4 text-caption text-ink-subtle">
        © {year} {info.name}. Todos los derechos reservados.
      </p>
    </footer>
  );
}
