import { render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Footer } from '@/components/footer';
import { BUSINESS_INFO, type BusinessInfo } from '@/lib/business-info';

afterEach(() => vi.useRealTimers());

describe('Footer', () => {
  it('es la región de cierre y muestra "Sobre nosotros" con el texto del negocio', () => {
    render(<Footer />);

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('heading', { name: 'Sobre nosotros' })).toBeInTheDocument();
    expect(within(footer).getByText(BUSINESS_INFO.about)).toBeInTheDocument();
  });

  it('con los datos por defecto no muestra la sección de datos del negocio', () => {
    render(<Footer />);

    expect(screen.queryByRole('region', { name: 'Datos del negocio' })).not.toBeInTheDocument();
    expect(screen.queryByRole('term')).not.toBeInTheDocument();
  });

  it('muestra cada dato definido y no deja filas vacías', () => {
    const info: BusinessInfo = { ...BUSINESS_INFO, legalName: 'Salazar SAC', ruc: '20123456789', phone: '987 654 321', hours: 'Lun a Dom, 12:00 a 18:00' };
    render(<Footer info={info} />);

    const business = screen.getByRole('region', { name: 'Datos del negocio' });
    expect(within(business).getByText('Salazar SAC')).toBeInTheDocument();
    expect(within(business).getByText('20123456789')).toBeInTheDocument();
    expect(within(business).getByText('987 654 321')).toBeInTheDocument();
    expect(within(business).getByText('Lun a Dom, 12:00 a 18:00')).toBeInTheDocument();
    expect(within(business).queryByText('Dirección:')).not.toBeInTheDocument();
    expect(within(business).getAllByRole('term')).toHaveLength(4);
  });

  it('muestra la línea de derechos con el año actual y el nombre del negocio', () => {
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2027-03-01T12:00:00Z'));
    render(<Footer />);

    expect(screen.getByText(/© 2027 Cevichería Salazar\. Todos los derechos reservados\./)).toBeInTheDocument();
  });

  it('no repite la navegación del encabezado', () => {
    render(<Footer />);

    expect(screen.queryByRole('link')).not.toBeInTheDocument();
  });
});
