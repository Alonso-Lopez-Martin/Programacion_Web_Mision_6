// URLs legibles para las fichas: /observaciones/saturno-desde-la-luna.

export const SLUG_REGEX = /^[a-z0-9]+(?:-[a-z0-9]+)*$/;
const MAX_SLUG_LENGTH = 60;

// Segmentos que ya son rutas propias de /observaciones y no pueden usarse como slug.
const RESERVED_SLUGS = new Set(['nueva']);

export function slugify(text: string): string {
  const slug = text
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // quita tildes y diéresis
    .toLowerCase()
    .replace(/ñ/g, 'n')
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, MAX_SLUG_LENGTH)
    .replace(/-+$/g, '');
  return slug || 'observacion';
}

// Primer slug libre a partir del título: «luna-de-sangre», «luna-de-sangre-2»…
export function uniqueSlug(title: string, taken: ReadonlySet<string>): string {
  const base = slugify(title);
  const isFree = (candidate: string) => !taken.has(candidate) && !RESERVED_SLUGS.has(candidate);
  if (isFree(base)) return base;
  for (let n = 2; ; n += 1) {
    const candidate = `${base}-${n}`;
    if (isFree(candidate)) return candidate;
  }
}
