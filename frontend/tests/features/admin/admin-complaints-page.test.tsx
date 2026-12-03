import { render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as api from '@/features/admin/admin-complaint-api';
import type { AdminComplaintDetail, AdminComplaintRow } from '@/features/admin/admin-complaint-api';
import { AdminComplaintsPage } from '@/features/admin/admin-complaints-page';
import { QueryWrapper } from '@tests/utils/query-wrapper';

vi.mock('@/features/admin/admin-complaint-api');

const row = (overrides: Partial<AdminComplaintRow> = {}): AdminComplaintRow => ({
  id: 1,
  code: 'HR-2026-000001',
  createdAt: '2026-11-02T15:00:00Z',
  type: 'RECLAMO',
  consumerName: 'María Quispe',
  goodDescription: 'Ceviche clásico',
  status: 'PENDIENTE',
  dueDate: '2026-11-23',
  businessDaysLeft: 9,
  respondedAt: null,
  ...overrides,
});

const detail = (overrides: Partial<AdminComplaintDetail> = {}): AdminComplaintDetail => ({
  id: 1,
  code: 'HR-2026-000001',
  createdAt: '2026-11-02T15:00:00Z',
  type: 'RECLAMO',
  firstName: 'María',
  lastName: 'Quispe',
  documentType: 'DNI',
  documentNumber: '12345678',
  phone: '987654321',
  email: 'maria@correo.com',
  minor: false,
  guardianName: null,
  guardianDocumentNumber: null,
  orderCode: 'SAL-001042',
  goodDescription: 'Ceviche clásico',
  claimedAmount: 32.5,
  detail: 'Llegó frío.\nY tarde.',
  request: 'Devolución.',
  status: 'PENDIENTE',
  dueDate: '2026-11-23',
  businessDaysLeft: 9,
  response: null,
  respondedAt: null,
  respondedBy: null,
  ...overrides,
});

const page = (items: AdminComplaintRow[]) => ({ items, page: 1, pageSize: 15, totalItems: items.length, totalPages: items.length ? 1 : 0 });

function renderPage(entry = '/admin/reclamos') {
  render(
    <QueryWrapper>
      <MemoryRouter initialEntries={[entry]}>
        <AdminComplaintsPage />
      </MemoryRouter>
    </QueryWrapper>,
  );
}

describe('AdminComplaintsPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    vi.mocked(api.listAdminComplaints).mockResolvedValue(page([row()]));
    vi.mocked(api.getAdminComplaint).mockResolvedValue(detail());
  });

  it('lista por defecto los pendientes con su tipo, consumidor y plazo', async () => {
    renderPage();

    expect(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' })).toBeInTheDocument();
    expect(screen.getByText('María Quispe')).toBeInTheDocument();
    expect(screen.getByText('Reclamo')).toBeInTheDocument();
    expect(screen.getByText('Vence en 9 días')).toBeInTheDocument();
    expect(api.listAdminComplaints).toHaveBeenCalledWith({ page: 1, status: 'PENDIENTE', type: undefined, q: undefined });
  });

  it('resalta las hojas por vencer y las vencidas', async () => {
    vi.mocked(api.listAdminComplaints).mockResolvedValue(
      page([
        row({ id: 1, code: 'HR-2026-000001', businessDaysLeft: 2 }),
        row({ id: 2, code: 'HR-2026-000002', businessDaysLeft: -3 }),
        row({ id: 3, code: 'HR-2026-000003', businessDaysLeft: 0 }),
      ]),
    );
    renderPage();

    expect(await screen.findByText('Vence en 2 días')).toHaveClass('bg-warning-surface');
    expect(screen.getByText('Vencida')).toHaveClass('bg-error-surface');
    expect(screen.getByText('Vence hoy')).toBeInTheDocument();
  });

  it('una hoja respondida no muestra aviso de plazo', async () => {
    vi.mocked(api.listAdminComplaints).mockResolvedValue(
      page([row({ status: 'RESPONDIDA', businessDaysLeft: null, respondedAt: '2026-11-04T15:00:00Z' })]),
    );
    renderPage('/admin/reclamos?status=RESPONDIDA');

    expect(await screen.findByText('Respondida')).toBeInTheDocument();
    expect(screen.queryByText(/Vence/)).not.toBeInTheDocument();
    expect(api.listAdminComplaints).toHaveBeenCalledWith(expect.objectContaining({ status: 'RESPONDIDA' }));
  });

  it('filtra por tipo, estado y búsqueda', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByText('María Quispe');

    await user.selectOptions(screen.getByLabelText('Tipo'), 'QUEJA');
    await waitFor(() => expect(api.listAdminComplaints).toHaveBeenLastCalledWith(expect.objectContaining({ type: 'QUEJA' })));
    await user.selectOptions(screen.getByLabelText('Estado'), 'TODAS');
    await waitFor(() => expect(api.listAdminComplaints).toHaveBeenLastCalledWith(expect.objectContaining({ status: 'TODAS' })));
    await user.type(screen.getByRole('searchbox', { name: 'Buscar reclamos' }), 'quispe{enter}');
    await waitFor(() => expect(api.listAdminComplaints).toHaveBeenLastCalledWith(expect.objectContaining({ q: 'quispe' })));
  });

  it('muestra un mensaje cuando no hay hojas', async () => {
    vi.mocked(api.listAdminComplaints).mockResolvedValue(page([]));
    renderPage();

    expect(await screen.findByText('No hay reclamos pendientes.')).toBeInTheDocument();
  });

  it('con filtros y sin resultados lo dice', async () => {
    vi.mocked(api.listAdminComplaints).mockResolvedValue(page([]));
    renderPage('/admin/reclamos?type=QUEJA');

    expect(await screen.findByText('No hay reclamos con estos filtros.')).toBeInTheDocument();
  });

  it('si falla la carga permite reintentar', async () => {
    const user = userEvent.setup();
    vi.mocked(api.listAdminComplaints).mockRejectedValueOnce(new Error('x')).mockResolvedValue(page([row()]));
    renderPage();

    expect(await screen.findByText('No pudimos cargar los reclamos.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Reintentar' }));
    expect(await screen.findByText('María Quispe')).toBeInTheDocument();
  });

  it('el detalle muestra la hoja completa y el formulario de respuesta', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('DNI 12345678')).toBeInTheDocument();
    expect(within(dialog).getByText('maria@correo.com')).toBeInTheDocument();
    expect(within(dialog).getByText('SAL-001042')).toBeInTheDocument();
    expect(within(dialog).getByText('S/ 32.50')).toBeInTheDocument();
    expect(within(dialog).getByText(/Llegó frío\./)).toBeInTheDocument();
    expect(within(dialog).getByLabelText('Tu respuesta')).toBeInTheDocument();
  });

  it('responde, cierra el detalle y avisa a quién se envió', async () => {
    const user = userEvent.setup();
    vi.mocked(api.respondToComplaint).mockResolvedValue(detail({ status: 'RESPONDIDA', response: 'Listo' }));
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    await user.type(await screen.findByLabelText('Tu respuesta'), 'Te devolvemos el importe.');
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }));

    expect(await screen.findByText('Respuesta enviada a maria@correo.com')).toBeInTheDocument();
    expect(api.respondToComplaint).toHaveBeenCalledWith(1, 'Te devolvemos el importe.');
    expect(screen.queryByRole('dialog')).not.toBeInTheDocument();
  });

  it('no envía una respuesta vacía ni de más de 3000 caracteres', async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    await user.click(await screen.findByRole('button', { name: 'Enviar respuesta' }));
    expect(await screen.findByText('Escribe la respuesta.')).toBeInTheDocument();

    await user.click(screen.getByLabelText('Tu respuesta'));
    await user.paste('x'.repeat(3001));
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }));
    expect(await screen.findByText('Máximo 3000 caracteres.')).toBeInTheDocument();
    expect(api.respondToComplaint).not.toHaveBeenCalled();
  });

  it('si el correo falla avisa que la hoja sigue pendiente y deja reintentar', async () => {
    const user = userEvent.setup();
    vi.mocked(api.respondToComplaint).mockRejectedValue(
      Object.assign(new Error('x'), { isAxiosError: true, response: { status: 502, data: { fieldErrors: [], message: 'm' } } }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    await user.type(await screen.findByLabelText('Tu respuesta'), 'Hola');
    await user.click(screen.getByRole('button', { name: 'Enviar respuesta' }));

    expect(await screen.findByText('No pudimos enviar el correo. La hoja sigue pendiente: intenta de nuevo.')).toBeInTheDocument();
    expect(screen.getByLabelText('Tu respuesta')).toHaveValue('Hola');
    expect(screen.getByRole('button', { name: 'Enviar respuesta' })).toBeEnabled();
  });

  it('una hoja respondida muestra la respuesta enviada y no deja responder de nuevo', async () => {
    const user = userEvent.setup();
    vi.mocked(api.listAdminComplaints).mockResolvedValue(
      page([row({ status: 'RESPONDIDA', businessDaysLeft: null, respondedAt: '2026-11-04T15:00:00Z' })]),
    );
    vi.mocked(api.getAdminComplaint).mockResolvedValue(
      detail({
        status: 'RESPONDIDA',
        businessDaysLeft: null,
        response: 'Te devolvemos el importe.',
        respondedAt: '2026-11-04T15:00:00Z',
        respondedBy: 'Ana Torres',
      }),
    );
    renderPage('/admin/reclamos?status=RESPONDIDA');
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    const dialog = await screen.findByRole('dialog');
    expect(within(dialog).getByText('Te devolvemos el importe.')).toBeInTheDocument();
    expect(within(dialog).getByText(/por Ana Torres/)).toBeInTheDocument();
    expect(within(dialog).queryByLabelText('Tu respuesta')).not.toBeInTheDocument();
    expect(within(dialog).queryByRole('button', { name: 'Enviar respuesta' })).not.toBeInTheDocument();
  });

  it('muestra los datos del tutor si la hoja es de un menor', async () => {
    const user = userEvent.setup();
    vi.mocked(api.getAdminComplaint).mockResolvedValue(
      detail({ minor: true, guardianName: 'Rosa Quispe', guardianDocumentNumber: '87654321' }),
    );
    renderPage();
    await user.click(await screen.findByRole('button', { name: 'Ver la hoja HR-2026-000001' }));

    expect(await screen.findByText('Rosa Quispe (documento 87654321)')).toBeInTheDocument();
  });
});
