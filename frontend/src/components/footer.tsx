import { useState } from 'react';
import { Link } from 'react-router-dom';
import type { BusinessInfo } from '@/lib/business-info';
import { useBusinessInfo } from '@/lib/use-business-info';

interface FooterProps {
  info?: BusinessInfo;
}

export function Footer({ info: given }: FooterProps) {
  const loaded = useBusinessInfo();
  const info = given ?? loaded;
  const [year] = useState(() => new Date().getFullYear());
  const details = [
    { label: 'Razón social', value: info.legalName },
    { label: 'RUC', value: info.ruc },
    { label: 'Dirección', value: info.address },
    { label: 'Teléfono', value: info.phone },
    { label: 'Horario de atención', value: info.hours },
  ].filter((detail) => detail.value);

  return (
    <footer className="mt-auto print:hidden border-t border-border bg-surface-celeste px-6 py-8">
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
      <div className="mx-auto mt-8 flex w-full max-w-5xl flex-wrap items-center justify-between gap-2 border-t border-border pt-4 text-caption">
        <p className="text-ink-subtle">
          © {year} {info.name}. Todos los derechos reservados.
        </p>
        <Link
          to="/libro-de-reclamaciones"
          className="font-bold text-link underline-offset-2 hover:underline focus-visible:rounded-sm focus-visible:shadow-focus focus-visible:outline-none"
        >
          Libro de Reclamaciones
        </Link>
      </div>
    </footer>
  );
}
