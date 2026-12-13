import type { Metadata } from 'next';
import { notFound, permanentRedirect } from 'next/navigation';
import { CorruptedRecordView } from '@/components/observations/CorruptedRecordView';
import { ObservationDetail } from '@/components/observations/ObservationDetail';
import { resolveObservationForRequest as loadObservation } from '@/lib/observations';
import { observationPath } from '@/lib/routes';
import { toPublicObservation } from '@/lib/schemas/observationSchema';

export async function generateMetadata({ params }: PageProps<'/observaciones/[slug]'>): Promise<Metadata> {
  const { slug } = await params;
  const result = await loadObservation(slug);
  if (!result) return { title: 'Observación no encontrada' };
  if (result.status === 'corrupted') return { title: 'Registro corrupto' };
  if (result.status === 'moved') return {};

  const { title, observerName, location, country, notes } = result.observation;
  return {
    title,
    description: `${title}, captada por ${observerName} en ${location} (${country}). ${notes.slice(0, 120)}`,
    alternates: { canonical: observationPath(result.observation.slug) },
  };
}

// Sin generateStaticParams a propósito: las fichas cambian con cada POST, PATCH y DELETE;
// prerenderizarlas podría servir una ficha ya borrada o sin corregir hasta revalidarla, y
// renderizar bajo demanda sobre la instantánea en memoria es barato y siempre está al día.
//
// La URL usa un slug legible (/observaciones/saturno-desde-la-luna). Los ids técnicos
// siguen funcionando: redirigen al slug, salvo los registros corruptos, que no tienen uno fiable.
export default async function ObservacionPage({ params }: PageProps<'/observaciones/[slug]'>) {
  const { slug } = await params;
  const result = await loadObservation(slug);
  if (!result) notFound();
  // Enlace antiguo con el id técnico: redirección permanente a la URL legible.
  if (result.status === 'moved') permanentRedirect(observationPath(result.slug));

  if (result.status === 'corrupted') return <CorruptedRecordView report={result.report} />;

  return <ObservationDetail observation={toPublicObservation(result.observation)} />;
}
