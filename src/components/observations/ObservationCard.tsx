import Link from 'next/link';
import { CategoryBadge } from '@/components/observations/CategoryBadge';
import { ObservationImage } from '@/components/observations/ObservationImage';
import { TelemetryChips } from '@/components/observations/TelemetryChips';
import { observationPath } from '@/lib/routes';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

// Tarjeta pública: solo recibe la vista pública (sin correo ni teléfono).
export function ObservationCard({ observation }: { observation: PublicObservation }) {
  const href = observationPath(observation.slug);

  return (
    <article className="group flex flex-1 flex-col">
      <div className="relative">
        <Link
          href={href}
          aria-label={`Ver «${observation.title}»`}
          className="block focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-brand"
        >
          <ObservationImage
            src={observation.imageUrl}
            alt={`Astrofotografía «${observation.title}»`}
            sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
            className="aspect-4/3 transition-transform duration-500 group-hover:scale-[1.02]"
          />
        </Link>
        <div className="pointer-events-none absolute left-3 top-3">
          <CategoryBadge category={observation.category} />
        </div>
      </div>
      <div className="flex flex-1 flex-col gap-3 p-4">
        <h3 className="font-display text-lg font-semibold leading-snug">
          <Link
            href={href}
            className="rounded-sm hover:text-brand focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
          >
            {observation.title}
          </Link>
        </h3>
        <p className="text-sm text-ink-muted">
          Por <strong className="text-ink">{observation.observerName} {observation.observerSurname}</strong> ·{' '}
          {observation.location} ({observation.country})
        </p>
        <TelemetryChips observation={observation} />
        <p className="line-clamp-3 text-sm leading-relaxed text-ink-muted">{observation.notes}</p>
      </div>
    </article>
  );
}
