// URL pública de una ficha. Un único sitio para construirla.
export function observationPath(slug: string): string {
  return `/observaciones/${encodeURIComponent(slug)}`;
}
