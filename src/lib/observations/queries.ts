import 'server-only';
import { cache } from 'react';
import { countByCategory } from '@/lib/archive-stats';
import type { Category } from '@/lib/catalog';
import { decodeImageDataUrl, type DecodedImage } from '@/lib/image/dataUrl';
import type { ValidatedObservationsBatch } from '@/lib/schemas/observationSchema';
import { findValidated, loadSnapshot } from './snapshot';

// Consultas de solo lectura. Todas trabajan sobre la instantánea en memoria.

// Filtra en memoria un lote ya validado (válidas y corruptas de esa categoría).
export function filterByCategory(batch: ValidatedObservationsBatch, category?: Category): ValidatedObservationsBatch {
  if (!category) return batch;
  return {
    valid: batch.valid.filter((obs) => obs.category === category),
    corrupted: batch.corrupted.filter((report) => report.rawCategory === category),
  };
}

export async function listObservations(category?: Category): Promise<ValidatedObservationsBatch> {
  return filterByCategory((await loadSnapshot()).archive, category);
}

// Para la galería: la categoría pedida y el recuento de capturas válidas de todas las
// categorías (para el filtro), con una sola lectura.
export async function getGallery(category?: Category) {
  const { archive } = await loadSnapshot();
  return { ...filterByCategory(archive, category), counts: countByCategory(archive.valid) };
}

// Por id técnico (lo usa el API).
export async function getObservation(id: string) {
  return findValidated(await loadSnapshot(), id);
}

// Por el parámetro de la URL pública: primero como slug; si no, como id antiguo.
// - Slug de una observación válida → la observación.
// - Id de una observación válida → `moved` con su slug, para redirigir a la URL legible.
// - Id de un registro corrupto → el informe (no tiene un slug fiable).
export async function resolveObservationParam(param: string) {
  const current = await loadSnapshot();
  const idFromSlug = current.idsBySlug.get(param);
  if (idFromSlug) return findValidated(current, idFromSlug);

  const byId = findValidated(current, param);
  if (byId?.status === 'valid') return { status: 'moved', slug: byId.observation.slug } as const;
  return byId;
}

// Para Server Components: `cache` comparte el resultado dentro de una misma petición entre
// generateMetadata y la ficha, para no leer ni validar el archivo dos veces.
export const resolveObservationForRequest = cache(resolveObservationParam);

export type ImageResult =
  | { status: 'ok'; image: DecodedImage }
  | { status: 'not-found' }
  | { status: 'corrupted' };

// Imagen de una observación válida, lista para servirse como binario. El base64 se
// decodifica una vez por versión del archivo.
export async function getObservationImage(id: string): Promise<ImageResult> {
  const current = await loadSnapshot();
  const result = findValidated(current, id);
  if (!result) return { status: 'not-found' };
  if (result.status === 'corrupted') return { status: 'corrupted' };

  if (!current.images.has(id)) current.images.set(id, decodeImageDataUrl(result.observation.imageDataUrl));
  const image = current.images.get(id);
  return image ? { status: 'ok', image } : { status: 'corrupted' };
}
