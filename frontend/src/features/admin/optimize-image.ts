export const MAX_WIDTH = 1200;
export const QUALITY = 0.8;

export class UnreadableImageError extends Error {
  constructor(fileName: string) {
    super(`Cannot decode image ${fileName}`);
    this.name = 'UnreadableImageError';
  }
}

/**
 * Re-encodes a photo as WebP no wider than maxWidth. Falls back to the original file whenever the browser cannot
 * produce a smaller WebP; only a file the browser cannot decode at all is rejected.
 */
export async function optimizeImage(file: File, maxWidth = MAX_WIDTH): Promise<File> {
  if (typeof createImageBitmap !== 'function') return file;

  let bitmap: ImageBitmap;
  try {
    // Applies the EXIF orientation so portrait phone photos are not drawn sideways
    bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' });
  } catch {
    throw new UnreadableImageError(file.name);
  }

  try {
    const scale = bitmap.width > maxWidth ? maxWidth / bitmap.width : 1;
    const width = Math.round(bitmap.width * scale);
    const height = Math.round(bitmap.height * scale);
    // HTMLCanvasElement rather than OffscreenCanvas, which older Safari versions lack
    const canvas = document.createElement('canvas');
    canvas.width = width;
    canvas.height = height;
    const context = canvas.getContext('2d');
    if (!context) return file;
    context.imageSmoothingQuality = 'high';
    context.drawImage(bitmap, 0, 0, width, height);

    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/webp', QUALITY));
    // Browsers without a WebP encoder silently return PNG
    if (!blob || blob.type !== 'image/webp' || blob.size >= file.size) return file;
    return new File([blob], `${file.name.replace(/\.[^.]+$/, '')}.webp`, { type: 'image/webp' });
  } catch {
    return file;
  } finally {
    bitmap.close();
  }
}
