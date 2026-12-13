import 'server-only';
import { randomUUID } from 'node:crypto';
import {
  storedObservationSchema,
  validateObservation,
  type CreateObservationInput,
  type StoredObservation,
  type UpdateObservationInput,
} from '@/lib/schemas/observationSchema';
import { uniqueSlug } from '@/lib/slug';
import { invalidateSnapshot } from './snapshot';
import { recordId, updateRecords, type RecordsChange } from './storage';

// Escrituras. Pasan por la cola de `updateRecords` y descartan la instantánea al terminar.
async function write<T>(change: RecordsChange<T>): Promise<T> {
  try {
    return await updateRecords(change);
  } finally {
    invalidateSnapshot();
  }
}

function takenSlugs(records: unknown[]): Set<string> {
  const slugs = new Set<string>();
  for (const record of records) {
    const slug = (record as { slug?: unknown } | null)?.slug;
    if (typeof slug === 'string') slugs.add(slug);
  }
  return slugs;
}

// El id y el slug los pone el servidor. El slug se calcula dentro de la cola de escritura,
// así dos altas simultáneas con el mismo título no pueden acabar con el mismo slug.
export function createObservation(input: CreateObservationInput): Promise<StoredObservation> {
  return write((records) => {
    const created: StoredObservation = {
      id: `obs-${randomUUID()}`,
      slug: uniqueSlug(input.title, takenSlugs(records)),
      ...input,
    };
    return { records: [created, ...records], result: created };
  });
}

// Devuelve `false` si no existía ningún registro con ese id.
export function deleteObservation(id: string): Promise<boolean> {
  return write((records) => {
    const remaining = records.filter((record) => recordId(record) !== id);
    const found = remaining.length !== records.length;
    return { records: found ? remaining : null, result: found };
  });
}

export type UpdateResult =
  | { status: 'updated'; observation: StoredObservation }
  | { status: 'not-found' }
  | { status: 'corrupted' }
  | { status: 'invalid'; issues: { path: string; message: string }[] };

// Corrección parcial. El registro combinado se vuelve a validar entero (reglas cruzadas
// incluidas). El slug no cambia aunque cambie el título: los enlaces ya compartidos siguen
// funcionando.
export function updateObservation(id: string, changes: UpdateObservationInput): Promise<UpdateResult> {
  return write<UpdateResult>((records) => {
    const index = records.findIndex((record) => recordId(record) === id);
    if (index === -1) return { records: null, result: { status: 'not-found' } };
    if (validateObservation(records[index]).status === 'corrupted') {
      return { records: null, result: { status: 'corrupted' } };
    }

    const parsed = storedObservationSchema.safeParse({ ...(records[index] as object), ...changes });
    if (!parsed.success) {
      const issues = parsed.error.issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message }));
      return { records: null, result: { status: 'invalid', issues } };
    }
    const next = [...records];
    next[index] = parsed.data;
    return { records: next, result: { status: 'updated', observation: parsed.data } };
  });
}
