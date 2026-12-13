import { MAX_IMAGE_DATA_URL_LENGTH } from '@/lib/schemas/observationSchema';

// El usuario puede elegir fotos de hasta 4 MB; antes de enviarlas se redimensionan a un
// ancho máximo y se recomprimen para que lo guardado pese unos cientos de KB.
export const MAX_UPLOAD_BYTES = 4 * 1024 * 1024;
export const MAX_IMAGE_WIDTH = 1600;
const QUALITY_STEPS = [0.82, 0.7, 0.55];

export function fitWithin(width: number, height: number, maxWidth = MAX_IMAGE_WIDTH) {
  if (width <= maxWidth) return { width, height };
  return { width: maxWidth, height: Math.round((height * maxWidth) / width) };
}

export function dataUrlByteSize(dataUrl: string): number {
  const base64 = dataUrl.slice(dataUrl.indexOf(',') + 1);
  const padding = base64.endsWith('==') ? 2 : base64.endsWith('=') ? 1 : 0;
  return Math.floor((base64.length * 3) / 4) - padding;
}

export function formatBytes(bytes: number): string {
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1).replace('.', ',')} MB`;
}

export interface CompressedImage {
  dataUrl: string;
  width: number;
  height: number;
  bytes: number;
}

function encode(canvas: HTMLCanvasElement, quality: number): string {
  const webp = canvas.toDataURL('image/webp', quality);
  // Navegadores sin codificador WebP devuelven PNG: en ese caso se usa JPEG.
  return webp.startsWith('data:image/webp') ? webp : canvas.toDataURL('image/jpeg', quality);
}

export async function compressImage(file: Blob): Promise<CompressedImage> {
  const bitmap = await createImageBitmap(file);
  const { width, height } = fitWithin(bitmap.width, bitmap.height);
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('El navegador no permite procesar imágenes.');
  context.drawImage(bitmap, 0, 0, width, height);
  bitmap.close();

  let dataUrl = '';
  for (const quality of QUALITY_STEPS) {
    dataUrl = encode(canvas, quality);
    if (dataUrl.length <= MAX_IMAGE_DATA_URL_LENGTH) break;
  }
  return { dataUrl, width, height, bytes: dataUrlByteSize(dataUrl) };
}
