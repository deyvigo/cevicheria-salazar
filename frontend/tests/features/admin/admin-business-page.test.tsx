import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as businessApi from '@/features/admin/admin-business-api';
import { AdminBusinessPage } from '@/features/admin/admin-business-page';
import { QueryWrapper } from '@tests/utils/query-wrapper';

vi.mock('@/features/admin/admin-business-api');

const stored: businessApi.AdminBusiness = {
  about: 'Ceviches del día',
  legalName: 'Cevichería Salazar SAC',
  ruc: '20123456789',
  address: 'Jr. Pamplona 123',
  phone: null,
  hours: null,
  complaintsEmail: 'reclamos@cevicheria.pe',
};

function renderPage() {
  render(
    <QueryWrapper>
      <AdminBusinessPage />
    </QueryWrapper>,
  );
}

describe('AdminBusinessPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
  });

  it('muestra los datos actuales en el formulario', async () => {
    vi.mocked(businessApi.getAdminBusiness).mockResolvedValue(stored);
    renderPage();

    expect(await screen.findByLabelText('Razón social')).toHaveValue('Cevichería Salazar SAC');
    expect(screen.getByLabelText('RUC')).toHaveValue('20123456789');
    expect(screen.getByLabelText('Dirección')).toHaveValue('Jr. Pamplona 123');
    expect(screen.getByLabelText('Sobre nosotros (opcional)')).toHaveValue('Ceviches del día');
    expect(screen.getByLabelText('Teléfono (opcional)')).toHaveValue('');
    expect(screen.getByLabelText('Correo para avisos (opcional)')).toHaveValue('reclamos@cevicheria.pe');
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('guarda los cambios y avisa', async () => {
    const user = userEvent.setup();
    vi.mocked(businessApi.getAdminBusiness).mockResolvedValue(stored);
    vi.mocked(businessApi.updateAdminBusiness).mockResolvedValue({ ...stored, phone: '(01) 800-1234' });
    renderPage();

    await user.type(await screen.findByLabelText('Teléfono (opcional)'), '(01) 800-1234');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Datos del negocio actualizados')).toBeInTheDocument();
    expect(businessApi.updateAdminBusiness).toHaveBeenCalledWith({
      about: 'Ceviches del día',
      legalName: 'Cevichería Salazar SAC',
      ruc: '20123456789',
      address: 'Jr. Pamplona 123',
      phone: '(01) 800-1234',
      hours: '',
      complaintsEmail: 'reclamos@cevicheria.pe',
    });
  });

  it('exige razón social, RUC de 11 dígitos, dirección y un correo válido', async () => {
    const user = userEvent.setup();
    vi.mocked(businessApi.getAdminBusiness).mockResolvedValue(stored);
    renderPage();

    await user.clear(await screen.findByLabelText('Razón social'));
    await user.clear(screen.getByLabelText('RUC'));
    await user.type(screen.getByLabelText('RUC'), '2012345');
    await user.clear(screen.getByLabelText('Dirección'));
    await user.clear(screen.getByLabelText('Correo para avisos (opcional)'));
    await user.type(screen.getByLabelText('Correo para avisos (opcional)'), 'no-es-correo');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('La razón social es obligatoria.')).toBeInTheDocument();
    expect(screen.getByText('El RUC debe tener 11 dígitos.')).toBeInTheDocument();
    expect(screen.getByText('La dirección es obligatoria.')).toBeInTheDocument();
    expect(screen.getByText('Ingresa un correo válido.')).toBeInTheDocument();
    expect(businessApi.updateAdminBusiness).not.toHaveBeenCalled();
  });

  it('muestra en su campo el error que devuelve el servidor', async () => {
    const user = userEvent.setup();
    vi.mocked(businessApi.getAdminBusiness).mockResolvedValue(stored);
    vi.mocked(businessApi.updateAdminBusiness).mockRejectedValue(
      new AxiosError('Bad Request', 'ERR_BAD_REQUEST', undefined, undefined, {
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { status: 400, error: 'Validación fallida', fieldErrors: [{ field: 'ruc', message: 'RUC rechazado.' }] },
      }),
    );
    renderPage();

    await user.type(await screen.findByLabelText('Dirección'), ' 2');
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('RUC rechazado.')).toBeInTheDocument();
  });

  it('ofrece reintentar si no se pudieron cargar los datos', async () => {
    vi.mocked(businessApi.getAdminBusiness).mockRejectedValue(new Error('network'));
    renderPage();

    expect(await screen.findByText('No pudimos cargar los datos del negocio.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
