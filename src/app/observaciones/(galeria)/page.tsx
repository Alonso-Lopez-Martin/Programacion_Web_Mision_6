import type { Metadata } from 'next';
import { CategoryFilter } from '@/components/observations/CategoryFilter';
import { CorruptedSection } from '@/components/observations/CorruptedSection';
import { EmptyGallery } from '@/components/observations/EmptyGallery';
import { ObservationGrid } from '@/components/observations/ObservationGrid';
import { UnknownCategoryNotice } from '@/components/observations/UnknownCategoryNotice';
import { CATEGORIES, parseCategoryParam } from '@/lib/catalog';
import { pluralize } from '@/lib/format';
import { getGallery } from '@/lib/observations';
import { toPublicObservation } from '@/lib/schemas/observationSchema';

export const metadata: Metadata = {
  title: 'Galería de observaciones',
  description: 'Astrofotografías de la red ciudadana filtrables por categoría.',
};

// Galería cargada en el servidor. El filtro llega en `?categoria=`; una categoría
// desconocida no se ignora en silencio: se avisa y se muestran todas (el API da 400).
export default async function ObservacionesPage({ searchParams }: PageProps<'/observaciones'>) {
  const { categoria } = await searchParams;
  const { category, unknown } = parseCategoryParam(categoria);

  const gallery = await getGallery(category ?? undefined);
  const observations = gallery.valid.map(toPublicObservation);

  return (
    <>
      <header className="flex flex-col gap-3">
        <h1 className="font-display text-3xl font-bold sm:text-4xl">
          {category ? CATEGORIES[category].label : 'Galería de observaciones'}
        </h1>
        <p className="max-w-prose text-ink-muted">
          {pluralize(observations.length, 'captura validada', 'capturas validadas')}
          {category ? ` · ${CATEGORIES[category].hint}` : ' en el archivo ciudadano'}. Pulsa una para ver su ficha completa.
        </p>
      </header>

      {unknown && <UnknownCategoryNotice value={unknown} />}
      <CategoryFilter active={category} counts={gallery.counts} />
      <CorruptedSection reports={gallery.corrupted} />
      {observations.length === 0 ? <EmptyGallery category={category} /> : <ObservationGrid observations={observations} />}
    </>
  );
}
