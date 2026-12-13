// Catálogo de categorías y equipos: datos puros compartidos por servidor y cliente.

export const CATEGORY_VALUES = [
  'cielo-profundo',
  'sistema-solar',
  'lluvia-meteoros',
  'eclipse-transito',
  'fenomeno-atmosferico',
] as const;

export const EQUIPMENT_VALUES = ['telescopio', 'camara-dslr', 'smartphone', 'observatorio'] as const;

export type Category = (typeof CATEGORY_VALUES)[number];
export type Equipment = (typeof EQUIPMENT_VALUES)[number];

interface CategoryInfo {
  label: string;
  hint: string;
}

export const CATEGORIES: Record<Category, CategoryInfo> = {
  'cielo-profundo': { label: 'Cielo profundo', hint: 'Nebulosas y galaxias' },
  'sistema-solar': { label: 'Sistema solar', hint: 'Planetas y Luna' },
  'lluvia-meteoros': { label: 'Lluvia de meteoros', hint: 'Perseidas, Gemínidas…' },
  'eclipse-transito': { label: 'Eclipse o tránsito', hint: 'Sombras y alineaciones' },
  'fenomeno-atmosferico': { label: 'Fenómeno atmosférico', hint: 'Auroras y airglow' },
};

export const EQUIPMENT_LABELS: Record<Equipment, string> = {
  telescopio: 'Telescopio + cámara dedicada',
  'camara-dslr': 'Cámara DSLR / mirrorless en trípode',
  smartphone: 'Smartphone con adaptador ocular',
  observatorio: 'Telescopio remoto / observatorio',
};

export function isCategory(value: unknown): value is Category {
  return typeof value === 'string' && (CATEGORY_VALUES as readonly string[]).includes(value);
}

const MONTHS = ['ene', 'feb', 'mar', 'abr', 'may', 'jun', 'jul', 'ago', 'sep', 'oct', 'nov', 'dic'];

// `capturedAt` es la hora local del observador ("2026-11-10T19:02", sin zona horaria).
// Se formatea a mano para no reinterpretarla con la zona horaria del servidor.
export function formatCaptureDate(value: string): string {
  const match = /^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})/.exec(value);
  if (!match) return value;
  const [, year, month, day, hour, minute] = match;
  return `${Number(day)} ${MONTHS[Number(month) - 1]} ${year}, ${hour}:${minute}`;
}

// Interpreta `?categoria=` de la galería: una categoría válida, ninguna, o un valor
// desconocido que la interfaz debe señalar (igual que el API responde 400).
export function parseCategoryParam(value: string | string[] | undefined) {
  if (value === undefined || value === '') return { category: null, unknown: null };
  if (isCategory(value)) return { category: value, unknown: null };
  return { category: null, unknown: previewUserText(Array.isArray(value) ? value.join(', ') : value) };
}

// Recorta y limpia un texto del usuario antes de citarlo en un mensaje (API o interfaz):
// sin caracteres de control y con un máximo de 40 caracteres.
export function previewUserText(value: string, max = 40): string {
  const clean = value.replace(/[\u0000-\u001f\u007f]/g, '').trim();
  return clean.length > max ? `${clean.slice(0, max)}…` : clean;
}
