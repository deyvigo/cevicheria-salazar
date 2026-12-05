import { render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter } from 'react-router-dom';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { QueryWrapper } from '@tests/utils/query-wrapper';
import { ComplaintPage } from '@/features/reclamos/complaint-page';
import { createComplaint, type Complaint } from '@/features/reclamos/complaints-api';
import * as businessApi from '@/lib/business-api';

let mockUser: { firstName: string; lastName: string; phone: string; email: string } | null = null;
vi.mock('@/context/auth-context', () => ({ useAuth: () => ({ user: mockUser, isLoading: false }) }));
vi.mock('@/features/reclamos/complaints-api', () => ({ createComplaint: vi.fn() }));

const saved: Complaint = {
  code: 'HR-2026-000123',
  createdAt: '2026-11-08T19:30:00Z',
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
  orderCode: null,
  goodDescription: 'Ceviche clásico',
  claimedAmount: 32.5,
  detail: 'Llegó frío.',
  request: 'Devolución.',
};

function renderPage() {
  return render(
    <MemoryRouter>
      <QueryWrapper>
        <ComplaintPage />
      </QueryWrapper>
    </MemoryRouter>,
  );
}

async function fillRequired(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByLabelText('Nombres'), 'María');
  await user.type(screen.getByLabelText('Apellidos'), 'Quispe');
  await user.type(screen.getByLabelText('Número de documento'), '12345678');
  await user.type(screen.getByLabelText('Teléfono'), '987654321');
  await user.type(screen.getByLabelText('Correo'), 'maria@correo.com');
  await user.type(screen.getByLabelText('Producto o servicio'), 'Ceviche clásico');
  await user.type(screen.getByLabelText('Detalle'), 'Llegó frío.');
  await user.type(screen.getByLabelText('Pedido del consumidor'), 'Devolución.');
}

describe('ComplaintPage', () => {
  beforeEach(() => {
    mockUser = null;
    vi.mocked(createComplaint).mockReset();
    window.scrollTo = vi.fn();
  });

  it('prellena los datos de quien tiene sesión', () => {
    mockUser = { firstName: 'María', lastName: 'Quispe', phone: '987654321', email: 'maria@correo.com' };
    renderPage();

    expect(screen.getByLabelText('Nombres')).toHaveValue('María');
    expect(screen.getByLabelText('Correo')).toHaveValue('maria@correo.com');
  });

  it('no envía y marca los campos obligatorios y la declaración', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    expect(await screen.findByText('El nombre es obligatorio.')).toBeInTheDocument();
    expect(screen.getByText('Cuéntanos qué pasó.')).toBeInTheDocument();
    expect(screen.getByText('Debes declarar que la información es verdadera.')).toBeInTheDocument();
    expect(createComplaint).not.toHaveBeenCalled();
  });

  it('valida el documento según su tipo', async () => {
    const user = userEvent.setup();
    renderPage();

    await user.type(screen.getByLabelText('Número de documento'), '123');
    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    expect(await screen.findByText('El DNI debe tener 8 dígitos.')).toBeInTheDocument();
  });

  it('pide los datos del tutor solo si es menor de edad', async () => {
    const user = userEvent.setup();
    renderPage();
    expect(screen.queryByLabelText('Nombre de tu padre, madre o tutor')).not.toBeInTheDocument();

    await user.click(screen.getByLabelText('Soy menor de edad'));
    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    expect(await screen.findByText('Indica el nombre de tu padre, madre o tutor.')).toBeInTheDocument();
    expect(screen.getByText('Indica el documento de tu padre, madre o tutor.')).toBeInTheDocument();
  });

  it('envía la hoja y muestra la constancia con su número', async () => {
    vi.mocked(createComplaint).mockResolvedValue(saved);
    const user = userEvent.setup();
    renderPage();

    await fillRequired(user);
    await user.type(screen.getByLabelText('Monto reclamado en S/ (opcional)'), '32,50');
    await user.click(screen.getByLabelText('Declaro que la información entregada es verdadera.'));
    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    expect(await screen.findByText('HR-2026-000123')).toBeInTheDocument();
    expect(screen.getByText(/Te enviamos una copia a maria@correo.com/)).toBeInTheDocument();
    expect(screen.getByText('S/ 32.50')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Imprimir' })).toBeInTheDocument();

    const payload = vi.mocked(createComplaint).mock.calls[0][0];
    expect(payload).toMatchObject({
      type: 'RECLAMO',
      documentType: 'DNI',
      minor: false,
      claimedAmount: 32.5,
      declaration: true,
      website: '',
    });
    expect(payload.submissionId).toMatch(/^[0-9a-f-]{36}$/);
    expect(payload.guardianName).toBeUndefined();
    expect(payload.orderCode).toBeUndefined();
  });

  it('la constancia identifica al proveedor con los datos del negocio', async () => {
    vi.mocked(businessApi.getBusinessInfo).mockResolvedValue({
      about: null,
      legalName: 'Cevichería Salazar SAC',
      ruc: '20123456789',
      address: 'Jr. Pamplona 123',
      phone: null,
      hours: null,
    });
    vi.mocked(createComplaint).mockResolvedValue(saved);
    const user = userEvent.setup();
    renderPage();

    await fillRequired(user);
    await user.click(screen.getByLabelText('Declaro que la información entregada es verdadera.'));
    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    expect(await screen.findByText('Cevichería Salazar SAC')).toBeInTheDocument();
    expect(screen.getByText('20123456789')).toBeInTheDocument();
    expect(screen.getByText('Jr. Pamplona 123')).toBeInTheDocument();
  });

  it('muestra el error del servidor en su campo y conserva lo escrito', async () => {
    vi.mocked(createComplaint).mockRejectedValue(
      Object.assign(new Error('x'), {
        isAxiosError: true,
        response: { status: 400, data: { fieldErrors: [{ field: 'email', message: 'Ingresa un correo válido.' }], message: 'm' } },
      }),
    );
    const user = userEvent.setup();
    renderPage();

    await fillRequired(user);
    await user.click(screen.getByLabelText('Declaro que la información entregada es verdadera.'));
    await user.click(screen.getByRole('button', { name: 'Enviar hoja' }));

    await waitFor(() => expect(screen.getByText('Ingresa un correo válido.')).toBeInTheDocument());
    expect(screen.getByLabelText('Detalle')).toHaveValue('Llegó frío.');
  });
});
