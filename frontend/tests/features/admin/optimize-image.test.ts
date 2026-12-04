import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { MAX_WIDTH, QUALITY, UnreadableImageError, optimizeImage } from '@/features/admin/optimize-image';

const original = (bytes = 1000, name = 'foto.jpg', type = 'image/jpeg') =>
  new File([new Uint8Array(bytes)], name, { type });

function fakeBitmap(width: number, height: number) {
  return { width, height, close: vi.fn() };
}

let drawImage: ReturnType<typeof vi.fn>;
let toBlobResult: Blob | null;
let canvasSize: { width: number; height: number };

beforeEach(() => {
  drawImage = vi.fn();
  toBlobResult = new Blob([new Uint8Array(100)], { type: 'image/webp' });
  vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(function (this: HTMLCanvasElement) {
    canvasSize = { width: this.width, height: this.height };
    return { drawImage, imageSmoothingQuality: 'low' } as unknown as CanvasRenderingContext2D;
  } as unknown as HTMLCanvasElement['getContext']);
  vi.spyOn(HTMLCanvasElement.prototype, 'toBlob').mockImplementation((callback) => callback(toBlobResult));
});

afterEach(() => {
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe('optimizeImage', () => {
  it('acepta otro ancho máximo, como los 2000 px del carrusel', async () => {
    const bitmap = fakeBitmap(3000, 2000);
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap));

    await optimizeImage(original(), 2000);

    expect(canvasSize).toEqual({ width: 2000, height: 1333 });
  });

  it('reduce una foto ancha a 1200 px conservando la proporción y la devuelve como WebP', async () => {
    const bitmap = fakeBitmap(3000, 2000);
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap));

    const result = await optimizeImage(original(1000, 'ceviche.JPG'));

    expect(canvasSize).toEqual({ width: MAX_WIDTH, height: 800 });
    expect(drawImage).toHaveBeenCalledWith(bitmap, 0, 0, MAX_WIDTH, 800);
    expect(HTMLCanvasElement.prototype.toBlob).toHaveBeenCalledWith(expect.any(Function), 'image/webp', QUALITY);
    expect(result.type).toBe('image/webp');
    expect(result.name).toBe('ceviche.webp');
    expect(result.size).toBe(100);
    expect(bitmap.close).toHaveBeenCalled();
  });

  it('una foto más angosta que 1200 px conserva su tamaño', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(fakeBitmap(800, 600)));

    await optimizeImage(original());

    expect(canvasSize).toEqual({ width: 800, height: 600 });
  });

  it('abre la foto aplicando la orientación de la cámara', async () => {
    const createImageBitmap = vi.fn().mockResolvedValue(fakeBitmap(800, 600));
    vi.stubGlobal('createImageBitmap', createImageBitmap);
    const file = original();

    await optimizeImage(file);

    expect(createImageBitmap).toHaveBeenCalledWith(file, { imageOrientation: 'from-image' });
  });

  it.each([
    ['el navegador no genera la imagen', null],
    ['el navegador no sabe generar WebP y devuelve PNG', new Blob([new Uint8Array(100)], { type: 'image/png' })],
    ['la versión WebP pesa más que la original', new Blob([new Uint8Array(2000)], { type: 'image/webp' })],
  ])('devuelve la original si %s', async (_case, blob) => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(fakeBitmap(800, 600)));
    toBlobResult = blob;
    const file = original();

    expect(await optimizeImage(file)).toBe(file);
  });

  it('devuelve la original si falla al dibujar (por ejemplo, sin memoria)', async () => {
    const bitmap = fakeBitmap(8000, 6000);
    vi.stubGlobal('createImageBitmap', vi.fn().mockResolvedValue(bitmap));
    drawImage.mockImplementation(() => {
      throw new Error('out of memory');
    });
    const file = original();

    expect(await optimizeImage(file)).toBe(file);
    expect(bitmap.close).toHaveBeenCalled();
  });

  it('devuelve la original si el navegador no tiene createImageBitmap', async () => {
    vi.stubGlobal('createImageBitmap', undefined);
    const file = original();

    expect(await optimizeImage(file)).toBe(file);
  });

  it('rechaza un archivo que el navegador no puede abrir', async () => {
    vi.stubGlobal('createImageBitmap', vi.fn().mockRejectedValue(new DOMException('bad', 'InvalidStateError')));

    await expect(optimizeImage(original())).rejects.toBeInstanceOf(UnreadableImageError);
  });
});
