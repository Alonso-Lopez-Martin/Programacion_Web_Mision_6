import type { ArchiveStats } from '@/lib/archive-stats';

function formatExposure(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.round(seconds / 60);
  return minutes < 60 ? `${minutes} min` : `${Math.round((minutes / 60) * 10) / 10} h`;
}

export function ArchiveStatsPanel({ stats }: { stats: ArchiveStats }) {
  const items = [
    { label: 'Capturas validadas', value: String(stats.total) },
    { label: 'Países', value: String(stats.countries) },
    { label: 'Categorías cubiertas', value: `${stats.categories} / 5` },
    { label: 'Bortle medio', value: stats.averageBortle === null ? '—' : stats.averageBortle.toLocaleString('es-ES') },
    { label: 'Exposición acumulada', value: formatExposure(stats.totalExposureSeconds) },
  ];

  return (
    <section
      aria-labelledby="telemetria-archivo"
      className="relative overflow-hidden rounded-panel border border-border bg-surface-card/80 p-6 shadow-2xl shadow-brand/10"
    >
      <div aria-hidden="true" className="absolute -right-16 -top-16 size-48 rounded-full border border-brand/30" />
      <div aria-hidden="true" className="absolute -right-8 -top-8 size-32 rounded-full border border-brand-gradient-end/30" />
      <h2 id="telemetria-archivo" className="font-display text-sm font-semibold uppercase tracking-widest text-ink-muted">
        Telemetría del archivo
      </h2>
      <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-5">
        {items.map((item) => (
          <div key={item.label} className="flex flex-col-reverse gap-1">
            <dt className="text-xs text-ink-muted">{item.label}</dt>
            <dd className="font-display text-3xl font-bold text-ink">{item.value}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
