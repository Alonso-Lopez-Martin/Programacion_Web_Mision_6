import { SectionBreadcrumbs } from '@/components/layout/SectionBreadcrumbs';
import { resolveObservationForRequest } from '@/lib/observations';

// Migas de la ficha con el título real. Comparte la lectura con la página gracias a `cache`.
// Si la lectura falla, la página ya muestra su error.tsx: las migas se quedan en la sección
// en lugar de tumbar todo el layout.
export default async function ObservationBreadcrumbs({ params }: PageProps<'/observaciones/[slug]'>) {
  const { slug } = await params;
  const result = await resolveObservationForRequest(slug).catch(() => undefined);

  if (result === null) return <SectionBreadcrumbs current="No encontrada" />;
  if (result === undefined || result.status === 'moved') return <SectionBreadcrumbs />;
  if (result.status === 'corrupted') return <SectionBreadcrumbs current="Registro corrupto" />;
  return <SectionBreadcrumbs current={result.observation.title} />;
}
