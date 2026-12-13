import { describe, expect, it } from 'vitest';
import { dataUrlByteSize, fitWithin, formatBytes } from './compressImage';
import { decodeImageDataUrl } from './dataUrl';

describe('fitWithin', () => {
  it('reduce al ancho máximo conservando la proporción', () => {
    expect(fitWithin(4000, 3000)).toEqual({ width: 1600, height: 1200 });
  });

  it('no amplía imágenes que ya caben', () => {
    expect(fitWithin(1200, 900)).toEqual({ width: 1200, height: 900 });
    expect(fitWithin(1600, 50)).toEqual({ width: 1600, height: 50 });
  });
});

describe('tamaño de las data URL', () => {
  it('calcula los bytes reales descontando el relleno base64', () => {
    expect(dataUrlByteSize('data:image/png;base64,QUJD')).toBe(3);
    expect(dataUrlByteSize('data:image/png;base64,QUI=')).toBe(2);
    expect(dataUrlByteSize('data:image/png;base64,QQ==')).toBe(1);
  });

  it('formatea KB y MB en español', () => {
    expect(formatBytes(300 * 1024)).toBe('300 KB');
    expect(formatBytes(3.5 * 1024 * 1024)).toBe('3,5 MB');
  });
});

describe('decodeImageDataUrl', () => {
  it('extrae el tipo MIME y los bytes', () => {
    const decoded = decodeImageDataUrl('data:image/webp;base64,UklGRg==');
    expect(decoded?.contentType).toBe('image/webp');
    expect(decoded?.bytes.toString()).toBe('RIFF');
  });

  it('rechaza tipos no admitidos y cadenas que no son data URL', () => {
    expect(decodeImageDataUrl('data:image/svg+xml;base64,PHN2Zz4=')).toBeNull();
    expect(decodeImageDataUrl('/Jupiter.jpg')).toBeNull();
  });
});
