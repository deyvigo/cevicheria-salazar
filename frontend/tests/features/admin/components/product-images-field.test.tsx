import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { useState } from 'react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { ProductImageItem } from '@/features/admin/admin-product-api';
import { ProductImagesField } from '@/features/admin/components/product-images-field';
import { UnreadableImageError, optimizeImage } from '@/features/admin/optimize-image';

vi.mock('@/features/admin/optimize-image', async (importOriginal) => ({
  ...(await importOriginal<typeof import('@/features/admin/optimize-image')>()),
  optimizeImage: vi.fn(),
}));

const MB = 1024 * 1024;
const photo = (name: string, bytes = 1, type = 'image/jpeg') => new File([new Uint8Array(bytes)], name, { type });
const webp = (name: string) => new File(['w'], name.replace(/\.[^.]+$/, '.webp'), { type: 'image/webp' });

function deferred<T>() {
  let resolve!: (value: T) => void;
  const promise = new Promise<T>((done) => {
    resolve = done;
  });
  return { promise, resolve };
}

const saved = (id: number): ProductImageItem => ({ key: `saved-${id}`, id, url: `https://media/${id}.jpg` });

interface HarnessProps {
  initial: ProductImageItem[];
  onChange?: (images: ProductImageItem[]) => void;
  onPreparingChange?: (preparing: boolean) => void;
}

function Harness({ initial, onChange, onPreparingChange }: HarnessProps) {
  const [images, setImages] = useState(initial);
  return (
    <ProductImagesField
      value={images}
      onChange={(next) => {
        setImages(next);
        onChange?.(next);
      }}
      onPreparingChange={onPreparingChange}
    />
  );
}

function order() {
  return screen.getAllByRole('img').map((image) => image.getAttribute('src'));
}

describe('ProductImagesField', () => {
  beforeEach(() => {
    URL.createObjectURL = vi.fn(() => `blob:${Math.random()}`);
    URL.revokeObjectURL = vi.fn();
    vi.mocked(optimizeImage).mockReset();
    vi.mocked(optimizeImage).mockImplementation(async (file) => webp(file.name));
  });

  it('muestra las imágenes en orden y marca la primera como principal', () => {
    render(<Harness initial={[saved(1), saved(2)]} />);

    expect(order()).toEqual(['https://media/1.jpg', 'https://media/2.jpg']);
    const items = screen.getAllByRole('listitem');
    expect(within(items[0]).getByText('Principal')).toBeInTheDocument();
    expect(within(items[1]).queryByText('Principal')).not.toBeInTheDocument();
  });

  it('arrastrar una imagen cambia el orden y la que llega al primer lugar es la principal', () => {
    render(<Harness initial={[saved(1), saved(2), saved(3)]} />);
    const items = screen.getAllByRole('listitem');

    fireEvent.dragStart(items[2]);
    fireEvent.drop(items[0]);

    expect(order()).toEqual(['https://media/3.jpg', 'https://media/1.jpg', 'https://media/2.jpg']);
    expect(within(screen.getAllByRole('listitem')[0]).getByText('Principal')).toBeInTheDocument();
  });

  it('soltar sobre sí misma no cambia nada', () => {
    const onChange = vi.fn();
    render(<Harness initial={[saved(1), saved(2)]} onChange={onChange} />);
    const items = screen.getAllByRole('listitem');

    fireEvent.dragStart(items[1]);
    fireEvent.drop(items[1]);

    expect(onChange).not.toHaveBeenCalled();
  });

  it('con teclado, Alt y las flechas mueven la imagen enfocada', async () => {
    const user = userEvent.setup();
    render(<Harness initial={[saved(1), saved(2), saved(3)]} />);

    screen.getAllByRole('listitem')[2].focus();
    await user.keyboard('{Alt>}{ArrowLeft}{/Alt}');

    expect(order()).toEqual(['https://media/1.jpg', 'https://media/3.jpg', 'https://media/2.jpg']);
  });

  it('quitar saca solo esa imagen', async () => {
    const user = userEvent.setup();
    render(<Harness initial={[saved(1), saved(2), saved(3)]} />);

    await user.click(screen.getByRole('button', { name: 'Quitar imagen 2' }));

    expect(order()).toEqual(['https://media/1.jpg', 'https://media/3.jpg']);
  });

  it('agregar una foto la convierte y añade al final la versión convertida con su vista previa', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    render(<Harness initial={[saved(1)]} onChange={onChange} />);

    const file = photo('nueva.png', 1, 'image/png');
    await user.upload(screen.getByLabelText('Archivos de imagen'), file);

    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(2));
    expect(optimizeImage).toHaveBeenCalledWith(file);
    const added = onChange.mock.lastCall?.[0][1].file as File;
    expect(added.name).toBe('nueva.webp');
    expect(added.type).toBe('image/webp');
    expect(URL.createObjectURL).toHaveBeenCalledWith(added);
  });

  it('convierte de una en una y conserva el orden en que se eligieron', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const first = deferred<File>();
    let active = 0;
    let maxActive = 0;
    vi.mocked(optimizeImage).mockImplementation(async (file) => {
      active += 1;
      maxActive = Math.max(maxActive, active);
      const result = file.name === 'a.jpg' ? await first.promise : webp(file.name);
      active -= 1;
      return result;
    });
    render(<Harness initial={[]} onChange={onChange} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), [photo('a.jpg'), photo('b.jpg')]);
    await act(async () => first.resolve(webp('a.jpg')));

    await waitFor(() => expect(onChange).toHaveBeenCalled());
    expect(onChange.mock.lastCall?.[0].map((image: ProductImageItem) => image.file?.name)).toEqual(['a.webp', 'b.webp']);
    expect(maxActive).toBe(1);
  });

  it('mientras prepara las fotos lo indica, deshabilita agregar y avisa al formulario', async () => {
    const user = userEvent.setup();
    const onPreparingChange = vi.fn();
    const pending = deferred<File>();
    vi.mocked(optimizeImage).mockReturnValue(pending.promise);
    render(<Harness initial={[saved(1)]} onPreparingChange={onPreparingChange} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), photo('lenta.jpg'));

    expect(await screen.findByText('Preparando imágenes…')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar imágenes' })).toBeDisabled();
    expect(onPreparingChange).toHaveBeenLastCalledWith(true);

    await act(async () => pending.resolve(webp('lenta.jpg')));

    expect(await screen.findByText('2 de 5')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: 'Agregar imágenes' })).toBeEnabled();
    expect(onPreparingChange).toHaveBeenLastCalledWith(false);
  });

  it('rechaza tipos no permitidos y archivos de más de 20 MB, y conserva el resto', async () => {
    const user = userEvent.setup({ applyAccept: false });
    render(<Harness initial={[]} />);

    const good = photo('ok.webp', 1, 'image/webp');
    const gif = photo('animada.gif', 1, 'image/gif');
    const big = photo('grande.jpg', 20 * MB + 1);
    await user.upload(screen.getByLabelText('Archivos de imagen'), [good, gif, big]);

    expect(await screen.findByText('Solo JPG, PNG o WebP de hasta 20 MB.')).toBeInTheDocument();
    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(1));
    expect(optimizeImage).toHaveBeenCalledTimes(1);
  });

  it('acepta una foto de más de 5 MB si al convertirla queda más liviana', async () => {
    const user = userEvent.setup();
    render(<Harness initial={[]} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), photo('celular.jpg', 8 * MB));

    await waitFor(() => expect(screen.getAllByRole('img')).toHaveLength(1));
    expect(screen.queryByText(/Solo JPG/)).not.toBeInTheDocument();
  });

  it('rechaza un archivo que el navegador no puede abrir, con el mensaje de formato', async () => {
    const user = userEvent.setup();
    vi.mocked(optimizeImage).mockImplementation(async (file) => {
      if (file.name === 'danada.jpg') throw new UnreadableImageError(file.name);
      return webp(file.name);
    });
    render(<Harness initial={[]} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), [photo('danada.jpg'), photo('buena.jpg')]);

    expect(await screen.findByText('Solo JPG, PNG o WebP de hasta 20 MB.')).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('rechaza una original de más de 5 MB que no se pudo convertir', async () => {
    const user = userEvent.setup();
    vi.mocked(optimizeImage).mockImplementation(async (file) => file);
    render(<Harness initial={[]} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), [photo('pesada.jpg', 6 * MB), photo('liviana.jpg')]);

    expect(await screen.findByText('No pudimos optimizar una imagen; elige una de hasta 5 MB.')).toBeInTheDocument();
    expect(screen.getAllByRole('img')).toHaveLength(1);
  });

  it('si se desmonta mientras prepara las fotos, descarta el resultado sin errores', async () => {
    const user = userEvent.setup();
    const onChange = vi.fn();
    const pending = deferred<File>();
    vi.mocked(optimizeImage).mockReturnValue(pending.promise);
    const consoleError = vi.spyOn(console, 'error');
    const { unmount } = render(<Harness initial={[]} onChange={onChange} />);

    await user.upload(screen.getByLabelText('Archivos de imagen'), photo('a.jpg'));
    unmount();
    await act(async () => pending.resolve(webp('a.jpg')));

    expect(onChange).not.toHaveBeenCalled();
    expect(URL.createObjectURL).not.toHaveBeenCalled();
    expect(consoleError).not.toHaveBeenCalled();
    consoleError.mockRestore();
  });

  it('con 5 imágenes deshabilita agregar e indica el máximo', async () => {
    render(<Harness initial={[1, 2, 3, 4, 5].map(saved)} />);

    expect(screen.getByRole('button', { name: 'Agregar imágenes' })).toBeDisabled();
    expect(screen.getByText('Máximo 5 imágenes')).toBeInTheDocument();
  });
});
