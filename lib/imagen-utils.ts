import sharp from 'sharp';

export const MAX_UPLOAD_BYTES = 10 * 1024 * 1024; // archivo original
const MAX_DIMENSION = 1280; // px, lado mayor
const WEBP_QUALITY = 75;

/**
 * Redimensiona (sin ampliar), corrige la orientación EXIF, elimina metadatos
 * y convierte a WebP. Lanza error si el archivo no es una imagen válida.
 */
export async function comprimirImagen(input: Buffer): Promise<Buffer> {
  return sharp(input, { limitInputPixels: 50_000_000 })
    .rotate()
    .resize({ width: MAX_DIMENSION, height: MAX_DIMENSION, fit: 'inside', withoutEnlargement: true })
    .webp({ quality: WEBP_QUALITY })
    .toBuffer();
}
