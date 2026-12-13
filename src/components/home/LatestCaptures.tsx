import Link from 'next/link';
import { CategoryBadge } from '@/components/observations/CategoryBadge';
import { ObservationImage } from '@/components/observations/ObservationImage';
import { observationPath } from '@/lib/routes';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

export function LatestCaptures({ observations }: { observations: PublicObservation[] }) {
  return (
    <section aria-labelledby="ultimas-capturas" className="flex flex-col gap-6">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 id="ultimas-capturas" className="font-display text-2xl font-bold sm:text-3xl">
          Últimas capturas
        </h2>
        <Link href="/observaciones" className="text-sm font-semibold text-brand hover:text-brand-hover">
          Ver todo el archivo →
        </Link>
      </div>
      {observations.length === 0 ? (
        <p className="text-ink-muted">Aún no hay capturas publicadas.</p>
      ) : (
        <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {observations.map((obs, index) => (
            <li key={obs.id}>
              <Link
                href={observationPath(obs.slug)}
                className="group relative block overflow-hidden rounded-panel border border-border focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand"
              >
                <ObservationImage
                  src={obs.imageUrl}
                  alt=""
                  priority={index === 0}
                  sizes="(min-width: 1024px) 33vw, (min-width: 640px) 50vw, 100vw"
                  className="aspect-square transition-transform duration-500 group-hover:scale-105"
                />
                <div className="absolute inset-x-0 bottom-0 flex flex-col gap-2 bg-linear-to-t from-space via-space/80 to-transparent p-4 pt-12">
                  <CategoryBadge category={obs.category} />
                  <span className="font-display text-lg font-semibold">{obs.title}</span>
                  <span className="text-xs text-ink-muted">
                    {obs.observerName} · {obs.country}
                  </span>
                </div>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
