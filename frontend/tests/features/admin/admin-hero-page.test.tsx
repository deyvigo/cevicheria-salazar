import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AxiosError, AxiosHeaders } from 'axios';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import * as heroApi from '@/features/admin/admin-hero-api';
import { AdminHeroPage } from '@/features/admin/admin-hero-page';
import { UnreadableImageError, optimizeImage } from '@/features/admin/optimize-image';
import type { HeroSlide } from '@/features/home/hero-api';
import { QueryWrapper } from '@tests/utils/query-wrapper';

vi.mock('@/features/admin/admin-hero-api');
vi.mock('@/features/admin/optimize-image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/admin/optimize-image')>()),
  optimizeImage: vi.fn(),
}));

function slides(count: number): HeroSlide[] {
  return Array.from({ length: count }, (_, index) => ({
    id: index + 1,
    smallUrl: `https://media/hero/${index + 1}-s.webp`,
    largeUrl: `https://media/hero/${index + 1}-l.webp`,
  }));
}

const photo = (name: string, type = 'image/jpeg') => new File([new Uint8Array(10)], name, { type });

function renderPage() {
  render(
    <QueryWrapper>
      <AdminHeroPage />
    </QueryWrapper>,
  );
}

function photoItems() {
  return screen.getAllByRole('listitem');
}

function savedOrder() {
  return vi.mocked(heroApi.saveHeroSlides).mock.calls[0][0].map((item) => item.id ?? 'nueva');
}

describe('AdminHeroPage', () => {
  beforeEach(() => {
    vi.resetAllMocks();
    URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
    URL.revokeObjectURL = vi.fn();
    vi.mocked(optimizeImage).mockImplementation(
      async (file, maxWidth) => new File([new Uint8Array(5)], `${file.name}-${maxWidth}.webp`, { type: 'image/webp' }),
    );
    vi.mocked(heroApi.getAdminHeroSlides).mockResolvedValue(slides(3));
    vi.mocked(heroApi.saveHeroSlides).mockImplementation(async (items) =>
      items.map((item, index) => ({ id: item.id ?? 100 + index, smallUrl: 's', largeUrl: 'l' })),
    );
  });

  it('muestra las fotos guardadas en orden, sin cambios que guardar', async () => {
    renderPage();

    expect(await screen.findByRole('img', { name: 'Foto 1' })).toHaveAttribute('src', 'https://media/hero/1-s.webp');
    expect(photoItems()).toHaveLength(3);
    expect(screen.getByText('3 de 8')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
    expect(screen.getByRole('button', { name: 'Descartar cambios' })).toBeDisabled();
  });

  it('agrega fotos en dos anchos y las guarda al final del carrusel', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    const file = photo('playa.jpg');
    await user.upload(screen.getByLabelText('Archivos de foto'), file);

    expect(await screen.findByText('Sin guardar')).toBeInTheDocument();
    expect(optimizeImage).toHaveBeenCalledWith(file, 1200);
    expect(optimizeImage).toHaveBeenCalledWith(file, 2000);
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByText('Carrusel actualizado')).toBeInTheDocument();
    const sent = vi.mocked(heroApi.saveHeroSlides).mock.calls[0][0];
    expect(savedOrder()).toEqual([1, 2, 3, 'nueva']);
    expect(sent[3].small?.name).toBe('playa.jpg-1200.webp');
    expect(sent[3].large?.name).toBe('playa.jpg-2000.webp');
  });

  it('avisa por nombre de las fotos que no puede leer o que no son imágenes', async () => {
    const user = userEvent.setup({ applyAccept: false });
    vi.mocked(optimizeImage).mockRejectedValue(new UnreadableImageError('rota.jpg'));
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    await user.upload(screen.getByLabelText('Archivos de foto'), [photo('rota.jpg'), photo('menu.pdf', 'application/pdf')]);

    expect(await screen.findByText('No pudimos leer: rota.jpg.')).toBeInTheDocument();
    expect(screen.getByText('Solo JPG, PNG o WebP de hasta 20 MB: menu.pdf.')).toBeInTheDocument();
    expect(photoItems()).toHaveLength(3);
  });

  it('no pasa de 8 fotos y avisa cuántas quedaron fuera', async () => {
    const user = userEvent.setup();
    vi.mocked(heroApi.getAdminHeroSlides).mockResolvedValue(slides(7));
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    await user.upload(screen.getByLabelText('Archivos de foto'), [photo('a.jpg'), photo('b.jpg'), photo('c.jpg')]);

    expect(await screen.findByText('El carrusel admite hasta 8 fotos: 2 quedaron fuera.')).toBeInTheDocument();
    await waitFor(() => expect(photoItems()).toHaveLength(8));
    expect(screen.getByText('Máximo 8 fotos')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar fotos' })).toBeDisabled();
  });

  it('ordena arrastrando una foto sobre otra', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    fireEvent.dragStart(photoItems()[2]);
    fireEvent.drop(photoItems()[0]);
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    await waitFor(() => expect(heroApi.saveHeroSlides).toHaveBeenCalled());
    expect(savedOrder()).toEqual([3, 1, 2]);
  });

  it('ordena con Alt y las flechas y anuncia la nueva posición', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    photoItems()[0].focus();
    await user.keyboard('{Alt>}{ArrowRight}{/Alt}');

    expect(screen.getByText('Foto movida a la posición 2 de 3.')).toBeInTheDocument();
    await user.click(screen.getByRole('button', { name: 'Guardar' }));
    await waitFor(() => expect(heroApi.saveHeroSlides).toHaveBeenCalled());
    expect(savedOrder()).toEqual([2, 1, 3]);
  });

  it('quita fotos pero nunca la última', async () => {
    const user = userEvent.setup();
    vi.mocked(heroApi.getAdminHeroSlides).mockResolvedValue(slides(2));
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    await user.click(screen.getByRole('button', { name: 'Quitar foto 1' }));

    expect(photoItems()).toHaveLength(1);
    expect(screen.getByRole('img', { name: 'Foto 1' })).toHaveAttribute('src', 'https://media/hero/2-s.webp');
    expect(screen.getByRole('button', { name: 'Quitar foto 1', hidden: true })).toBeDisabled();
  });

  it('descartar vuelve a las fotos guardadas', async () => {
    const user = userEvent.setup();
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    await user.click(screen.getByRole('button', { name: 'Quitar foto 2' }));
    await user.click(screen.getByRole('button', { name: 'Descartar cambios' }));

    expect(photoItems()).toHaveLength(3);
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('si guardar falla conserva los cambios y muestra el error', async () => {
    const user = userEvent.setup();
    vi.mocked(heroApi.saveHeroSlides).mockRejectedValue(
      new AxiosError('Bad Request', 'ERR_BAD_REQUEST', undefined, undefined, {
        status: 400,
        statusText: 'Bad Request',
        headers: {},
        config: { headers: new AxiosHeaders() },
        data: { fieldErrors: [{ field: 'slides', message: 'La lista de fotos no es válida.' }] },
      }),
    );
    renderPage();
    await screen.findByRole('img', { name: 'Foto 1' });

    await user.click(screen.getByRole('button', { name: 'Quitar foto 3' }));
    await user.click(screen.getByRole('button', { name: 'Guardar' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('La lista de fotos no es válida.');
    expect(photoItems()).toHaveLength(2);
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeEnabled();
  });

  it('sin fotos guardadas invita a agregar la primera', async () => {
    vi.mocked(heroApi.getAdminHeroSlides).mockResolvedValue([]);
    renderPage();

    expect(
      await screen.findByText('Aún no hay fotos en el carrusel. Agrega al menos una para mostrarla en la página de inicio.'),
    ).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar fotos' })).toBeEnabled();
    expect(screen.getByRole('button', { name: 'Guardar' })).toBeDisabled();
  });

  it('ofrece reintentar si no se pudieron cargar las fotos', async () => {
    vi.mocked(heroApi.getAdminHeroSlides).mockRejectedValue(new Error('network'));
    renderPage();

    expect(await screen.findByText('No pudimos cargar las fotos del carrusel.')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Reintentar' })).toBeInTheDocument();
  });
});
