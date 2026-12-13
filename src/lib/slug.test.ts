import { describe, expect, it } from 'vitest';
import { SLUG_REGEX, slugify, uniqueSlug } from './slug';

describe('slugify', () => {
  it('convierte el título en un slug legible sin tildes ni signos', () => {
    expect(slugify('Saturno desde la Luna')).toBe('saturno-desde-la-luna');
    expect(slugify('  Oposición de Júpiter: ¡Gredos 2026!  ')).toBe('oposicion-de-jupiter-gredos-2026');
    expect(slugify('Año de la Cigüeña')).toBe('ano-de-la-ciguena');
  });

  it('nunca devuelve un slug vacío y respeta el formato y la longitud máxima', () => {
    expect(slugify('★★★')).toBe('observacion');
    const long = slugify('Nebulosa '.repeat(20));
    expect(long.length).toBeLessThanOrEqual(60);
    expect(long).toMatch(SLUG_REGEX);
  });
});

describe('uniqueSlug', () => {
  it('añade un sufijo numérico si el slug ya existe', () => {
    expect(uniqueSlug('Luna de Sangre', new Set())).toBe('luna-de-sangre');
    expect(uniqueSlug('Luna de sangre', new Set(['luna-de-sangre']))).toBe('luna-de-sangre-2');
    expect(uniqueSlug('Luna de Sangre', new Set(['luna-de-sangre', 'luna-de-sangre-2']))).toBe('luna-de-sangre-3');
  });

  it('evita los segmentos reservados por otras rutas', () => {
    expect(uniqueSlug('Nueva', new Set())).toBe('nueva-2');
  });
});
