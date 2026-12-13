import { describe, expect, it } from 'vitest';
import { countByCategory, getArchiveStats } from './archive-stats';
import { formatCaptureDate, parseCategoryParam } from './catalog';

const sample = [
  { category: 'sistema-solar', country: 'España', bortleScale: 3, exposureSeconds: 60 },
  { category: 'sistema-solar', country: 'españa ', bortleScale: 8, exposureSeconds: 100 },
  { category: 'eclipse-transito', country: 'Italia', bortleScale: 4, exposureSeconds: 3600 },
] as const;

describe('estadísticas del archivo', () => {
  it('cuenta capturas por categoría', () => {
    expect(countByCategory([...sample])).toEqual({ 'sistema-solar': 2, 'eclipse-transito': 1 });
  });

  it('resume el archivo sin contar dos veces el mismo país escrito distinto', () => {
    expect(getArchiveStats([...sample])).toEqual({
      total: 3,
      countries: 2,
      categories: 2,
      averageBortle: 5,
      totalExposureSeconds: 3760,
    });
  });

  it('con el archivo vacío no divide entre cero', () => {
    expect(getArchiveStats([]).averageBortle).toBeNull();
  });
});

describe('formatCaptureDate', () => {
  it('respeta la hora local del observador sin aplicar zonas horarias', () => {
    expect(formatCaptureDate('2026-11-10T19:02')).toBe('10 nov 2026, 19:02');
  });

  it('devuelve el texto original si no es una fecha reconocible', () => {
    expect(formatCaptureDate('ayer por la noche')).toBe('ayer por la noche');
  });
});

describe('parseCategoryParam', () => {
  it('distingue categoría válida, sin filtro y valor desconocido', () => {
    expect(parseCategoryParam('lluvia-meteoros')).toEqual({ category: 'lluvia-meteoros', unknown: null });
    expect(parseCategoryParam(undefined)).toEqual({ category: null, unknown: null });
    expect(parseCategoryParam('')).toEqual({ category: null, unknown: null });
    expect(parseCategoryParam('agujeros-negros')).toEqual({ category: null, unknown: 'agujeros-negros' });
    expect(parseCategoryParam(['a', 'b'])).toEqual({ category: null, unknown: 'a, b' });
  });
});

describe('pluralize', () => {
  it('usa el singular solo para 1 y admite plurales irregulares', async () => {
    const { pluralize } = await import('./format');
    expect(pluralize(1, 'registro')).toBe('1 registro');
    expect(pluralize(0, 'registro')).toBe('0 registros');
    expect(pluralize(3, 'país', 'países')).toBe('3 países');
  });
});
