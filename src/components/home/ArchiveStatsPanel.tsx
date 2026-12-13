import Image from 'next/image';
import { Camera, Clock, Globe2, Layers, MoonStar } from 'lucide-react';
import type { ArchiveStats } from '@/lib/archive-stats';

function formatExposure(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  if (minutes < 60) return `${minutes} min`;
  return `${Math.round((minutes / 60) * 10) / 10} h`;
}

// Traduce el Bortle medio a algo que un usuario entienda de un vistazo.
function bortleLabel(value: number): string {
  if (value <= 2.5) return 'cielos vírgenes';
  if (value <= 4.5) return 'cielos rurales';
  if (value <= 6.5) return 'periferia urbana';
  return 'cielos de ciudad';
}

export function ArchiveStatsPanel({ stats }: { stats: ArchiveStats }) {
  const secondary = [
    { icon: Globe2, label: 'Países', value: String(stats.countries) },
    { icon: Layers, label: 'Categorías', value: `${stats.categories} / 5` },
    {
      icon: MoonStar,
      label: 'Cielo medio',
      value: stats.averageBortle === null ? '—' : `Bortle ${stats.averageBortle.toLocaleString('es-ES')}`,
      hint: stats.averageBortle === null ? undefined : bortleLabel(stats.averageBortle),
    },
    {
      icon: Clock,
      label: 'Luz acumulada',
      value: formatExposure(stats.totalExposureSeconds),
      hint: 'de exposición sumada',
    },
  ];

  return (
    <section
      aria-labelledby="archivo-cifras"
      className="relative overflow-hidden rounded-panel border border-border bg-surface-card/80 shadow-2xl shadow-brand/10"
    >
      {/* La Tierra vista desde el espacio: imagen completa como banda superior */}
      <div className="relative aspect-video w-full">
        <Image
          src="/earth.webp"
          alt=""
          fill
          aria-hidden="true"
          sizes="(min-width: 1024px) 40vw, 100vw"
          className="object-cover"
        />
        <div aria-hidden="true" className="absolute inset-x-0 bottom-0 h-24 bg-linear-to-t from-surface-card to-transparent" />
      </div>

      <div className="relative flex flex-col gap-6 p-6 pt-4">
        <h2 id="archivo-cifras" className="font-display text-xs font-semibold uppercase tracking-[0.2em] text-ink-muted">
          El archivo en cifras
        </h2>

        <div className="flex flex-col gap-1">
          <span className="bg-linear-to-r from-ink to-brand bg-clip-text font-display text-5xl font-bold leading-none text-transparent">
            {stats.total}
          </span>
          <span className="flex items-center gap-2 text-sm text-ink-muted">
            <Camera aria-hidden="true" className="size-4 shrink-0 text-brand" />
            capturas validadas en el archivo
          </span>
        </div>

        <dl className="grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border">
          {secondary.map(({ icon: Icon, label, value, hint }) => (
            <div key={label} className="flex flex-col gap-1 bg-surface-card p-4">
              <dt className="flex items-center gap-2 text-xs text-ink-muted">
                <Icon aria-hidden="true" className="size-4 text-brand" />
                {label}
              </dt>
              <dd className="font-display text-xl font-bold text-ink">{value}</dd>
              {hint && <dd className="text-xs text-ink-muted">{hint}</dd>}
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
