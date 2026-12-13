import { mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import type { ObservationFormValues, StoredObservation } from '@/lib/schemas/observationSchema';

export const TINY_PNG = 'data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAQAAAC1HAwCAAAAC0lEQVR42mNkYAAAAAYAAjCB0C8AAAAASUVORK5CYII=';

export const validInput = {
  observerName: 'Elena',
  observerSurname: 'Vázquez',
  email: 'elena.vazquez@astro.es',
  phone: '+34 611223344',
  title: 'Oposición de Júpiter desde La Palma',
  category: 'sistema-solar',
  country: 'España',
  location: 'Roque de los Muchachos',
  capturedAt: '2026-02-14T23:15',
  equipment: 'telescopio',
  exposureSeconds: 120,
  bortleScale: 2,
  imageDataUrl: TINY_PNG,
  notes: 'Seeing excelente de 0.8 segundos de arco con cámara planetaria dedicada.',
} satisfies Omit<StoredObservation, 'id' | 'slug'>;

export const validForm: ObservationFormValues = { ...validInput, acceptsLicense: true };

export const storedRecords: unknown[] = [
  { id: 'obs-jupiter', slug: 'oposicion-de-jupiter', ...validInput },
  { id: 'obs-perseidas', slug: 'perseidas-sobre-teruel', ...validInput, title: 'Perseidas sobre Teruel', category: 'lluvia-meteoros', equipment: 'camara-dslr' },
  {
    id: 'obs-corrupta',
    ...validInput,
    title: 'Registro roto',
    email: 'sin-arroba',
    bortleScale: 42,
  },
];

// Copia temporal del archivo de datos: cada test trabaja sobre su propio JSON.
export async function useTempDataFile(records: unknown[] = storedRecords) {
  const dir = await mkdtemp(path.join(tmpdir(), 'observaciones-'));
  const file = path.join(dir, 'observaciones.json');
  await writeFile(file, JSON.stringify(records), 'utf-8');
  process.env.OBSERVATIONS_DATA_FILE = file;
  return {
    file,
    write: (data: unknown[]) => writeFile(file, JSON.stringify(data), 'utf-8'),
    read: async () => JSON.parse(await readFile(file, 'utf-8')) as Record<string, unknown>[],
    cleanup: async () => {
      delete process.env.OBSERVATIONS_DATA_FILE;
      await rm(dir, { recursive: true, force: true });
    },
  };
}
