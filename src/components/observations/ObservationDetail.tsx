import Link from 'next/link';
import { CategoryBadge } from '@/components/observations/CategoryBadge';
import { EditObservationPanel } from '@/components/observations/EditObservationPanel';
import { DeleteObservationButton } from '@/components/observations/DeleteObservationButton';
import { ImageLightbox } from '@/components/observations/ImageLightbox';
import { ObservationImage } from '@/components/observations/ObservationImage';
import { TelemetryChips } from '@/components/observations/TelemetryChips';
import { CATEGORIES } from '@/lib/catalog';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

export function ObservationDetail({ observation }: { observation: PublicObservation }) {
  const alt = `Astrofotografía «${observation.title}»`;

  return (
    <article className="grid gap-8 lg:grid-cols-[minmax(0,3fr)_minmax(0,2fr)]">
      <div className="flex flex-col gap-3">
        <ObservationImage
          src={observation.imageUrl}
          alt={alt}
          priority
          sizes="(min-width: 1024px) 60vw, 100vw"
          className="aspect-4/3 rounded-panel border border-border"
        />
        <ImageLightbox src={observation.imageUrl} alt={alt} title={observation.title} />
      </div>

      <div className="flex flex-col gap-5">
        <CategoryBadge category={observation.category} />
        <h1 className="font-display text-3xl font-bold leading-tight sm:text-4xl">{observation.title}</h1>
        <p className="text-ink-muted">
          Captada por <strong className="text-ink">{observation.observerName} {observation.observerSurname}</strong>{' '}
          desde {observation.location} ({observation.country}).
        </p>
        <TelemetryChips observation={observation} />

        <section aria-labelledby="notas-campo" className="flex flex-col gap-2">
          <h2 id="notas-campo" className="font-display text-lg font-semibold">
            Notas de campo
          </h2>
          <p className="whitespace-pre-line leading-relaxed text-ink-muted">{observation.notes}</p>
        </section>

        <EditObservationPanel
          id={observation.id}
          values={{
            title: observation.title,
            category: observation.category,
            country: observation.country,
            location: observation.location,
            notes: observation.notes,
          }}
        />

        <div className="mt-auto flex flex-wrap items-center gap-3 border-t border-border pt-5">
          <Link
            href={`/observaciones?categoria=${observation.category}`}
            className="text-sm font-semibold text-brand hover:text-brand-hover"
          >
            Más capturas de {CATEGORIES[observation.category].label.toLowerCase()} →
          </Link>
          <DeleteObservationButton id={observation.id} title={observation.title} />
        </div>
      </div>
    </article>
  );
}
