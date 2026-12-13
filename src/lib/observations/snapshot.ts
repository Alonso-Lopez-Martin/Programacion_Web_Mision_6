import 'server-only';
import { validateObservation, validateObservationsBatch, type ValidatedObservationsBatch } from '@/lib/schemas/observationSchema';
import type { DecodedImage } from '@/lib/image/dataUrl';
import { fileVersion, readRawRecords, recordId } from './storage';

// Instantánea en memoria del archivo ya leído y validado. Se reutiliza mientras el archivo
// no cambie (un `stat` barato por petición) y se descarta al escribir. Así una ficha o una
// imagen no vuelven a leer, parsear y validar todo el JSON, y una edición manual del
// archivo se detecta sola. Sus datos se tratan como de solo lectura.
export interface Snapshot {
  key: string;
  archive: ValidatedObservationsBatch;
  recordsById: Map<string, unknown>;
  idsBySlug: Map<string, string>;
  validated: Map<string, ReturnType<typeof validateObservation>>;
  images: Map<string, DecodedImage | null>;
}

let snapshot: Snapshot | null = null;

export function invalidateSnapshot() {
  snapshot = null;
}

export async function loadSnapshot(): Promise<Snapshot> {
  const version = await fileVersion();
  if (version !== null && snapshot?.key === version) return snapshot;

  const raw = await readRawRecords();
  const recordsById = new Map<string, unknown>();
  for (const record of raw) {
    const id = recordId(record);
    if (id !== null && !recordsById.has(id)) recordsById.set(id, record);
  }
  const archive = validateObservationsBatch(raw);
  const next: Snapshot = {
    key: version ?? 'sin-archivo',
    archive,
    recordsById,
    // Solo los registros válidos tienen un slug fiable.
    idsBySlug: new Map(archive.valid.map((obs) => [obs.slug, obs.id])),
    validated: new Map(),
    images: new Map(),
  };
  snapshot = version === null ? null : next;
  return next;
}

export function findValidated(current: Snapshot, id: string) {
  const record = current.recordsById.get(id);
  if (record === undefined) return null;
  let result = current.validated.get(id);
  if (!result) {
    result = validateObservation(record);
    current.validated.set(id, result);
  }
  return result;
}
