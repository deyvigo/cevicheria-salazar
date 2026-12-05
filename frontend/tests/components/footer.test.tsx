import { render, screen, within } from '@testing-library/react';
import type { ReactNode } from 'react';
import { MemoryRouter } from 'react-router-dom';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { Footer } from '@/components/footer';
import * as businessApi from '@/lib/business-api';
import { DEFAULT_BUSINESS_INFO as BUSINESS_INFO, type BusinessInfo } from '@/lib/business-info';
import { QueryWrapper } from '@tests/utils/query-wrapper';

function Wrapper({ children }: { children: ReactNode }) {
  return (
    <QueryWrapper>
      <MemoryRouter>{children}</MemoryRouter>
    </QueryWrapper>
  );
}

afterEach(() => vi.useRealTimers());

describe('Footer', () => {
  it('es la región de cierre y muestra "Sobre nosotros" con el texto del negocio', () => {
    render(<Footer />, { wrapper: Wrapper });

    const footer = screen.getByRole('contentinfo');
    expect(within(footer).getByRole('heading', { name: 'Sobre nosotros' })).toBeInTheDocument();
    expect(within(footer).getByText(BUSINESS_INFO.about)).toBeInTheDocument();
  });

  it('sin datos del negocio no muestra la sección de datos', () => {
    render(<Footer info={{ name: BUSINESS_INFO.name, about: BUSINESS_INFO.about }} />, { wrapper: Wrapper });

    expect(screen.queryByRole('region', { name: 'Datos del negocio' })).not.toBeInTheDocument();
    expect(screen.queryByRole('term')).not.toBeInTheDocument();
  });

  it('muestra cada dato definido y no deja filas vacías', () => {
    const info: BusinessInfo = { name: BUSINESS_INFO.name, about: BUSINESS_INFO.about, legalName: 'Salazar SAC', ruc: '20123456789', phone: '987 654 321', hours: 'Lun a Dom, 12:00 a 18:00' };
    render(<Footer info={info} />, { wrapper: Wrapper });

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
    render(<Footer />, { wrapper: Wrapper });

    expect(screen.getByText(/© 2027 Cevichería Salazar\. Todos los derechos reservados\./)).toBeInTheDocument();
  });

  it('solo enlaza al Libro de Reclamaciones, sin repetir la navegación del encabezado', () => {
    render(<Footer />, { wrapper: Wrapper });

    const links = screen.getAllByRole('link');
    expect(links).toHaveLength(1);
    expect(links[0]).toHaveAccessibleName('Libro de Reclamaciones');
    expect(links[0]).toHaveAttribute('href', '/libro-de-reclamaciones');
  });

  it('sin datos propios carga los del negocio desde la API', async () => {
    vi.mocked(businessApi.getBusinessInfo).mockResolvedValueOnce({
      about: 'Ceviches del día',
      legalName: 'Salazar SAC',
      ruc: '20123456789',
      address: null,
      phone: '987 654 321',
      hours: '',
    });
    render(<Footer />, { wrapper: Wrapper });

    const business = await screen.findByRole('region', { name: 'Datos del negocio' });
    expect(screen.getByText('Ceviches del día')).toBeInTheDocument();
    expect(within(business).getByText('Salazar SAC')).toBeInTheDocument();
    expect(within(business).getByText('987 654 321')).toBeInTheDocument();
    expect(within(business).getAllByRole('term')).toHaveLength(3);
  });

  it('si la API falla muestra el texto por defecto sin datos del negocio', async () => {
    vi.mocked(businessApi.getBusinessInfo).mockRejectedValueOnce(new Error('network'));
    render(<Footer />, { wrapper: Wrapper });

    expect(await screen.findByText(BUSINESS_INFO.about)).toBeInTheDocument();
    expect(screen.queryByRole('region', { name: 'Datos del negocio' })).not.toBeInTheDocument();
  });
});
