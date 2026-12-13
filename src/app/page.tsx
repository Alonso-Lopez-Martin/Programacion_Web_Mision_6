import Link from 'next/link';
import { ArchiveStatsPanel } from '@/components/home/ArchiveStatsPanel';
import { HowItWorks } from '@/components/home/HowItWorks';
import { LatestCaptures } from '@/components/home/LatestCaptures';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { getArchiveStats } from '@/lib/archive-stats';
import { listObservations } from '@/lib/observations';
import { toPublicObservation } from '@/lib/schemas/observationSchema';

// Portada estática (ISR): se genera en el build con los datos reales y se regenera bajo
// demanda cuando el API publica, corrige o borra (revalidateArchive en lib/revalidate.ts).
// La revalidación por tiempo es solo un respaldo por si el archivo se edita a mano.
export const revalidate = 3600;

export default async function HomePage() {
  const { valid } = await listObservations();
  const observations = valid.map(toPublicObservation);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-section px-4 py-section sm:px-6">
      <section className="grid items-center gap-10 lg:grid-cols-[1.2fr_1fr]">
        <div className="flex animate-fade-up flex-col gap-6">
          <p className="w-fit rounded-full border border-brand/40 px-3 py-1 text-xs font-semibold uppercase tracking-widest text-brand">
            Archivo de ciencia ciudadana
          </p>
          <h1 className="font-display text-4xl font-bold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
            El cielo nocturno, <span className="bg-linear-to-r from-brand to-brand-gradient-end bg-clip-text text-transparent">fotografiado por todos</span>
          </h1>
          <p className="max-w-prose text-lg leading-relaxed text-ink-muted">
            Aficionados de cualquier lugar comparten sus astrofotografías junto con la telemetría de cada toma: equipo,
            exposición y calidad del cielo en la escala Bortle. Cada registro se valida antes de entrar en el archivo.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/observaciones" className={buttonClasses('primary')}>
              Explorar la galería
            </Link>
            <Link href="/observaciones/nueva" className={buttonClasses('secondary')}>
              Publicar mi captura
            </Link>
          </div>
        </div>
        <ArchiveStatsPanel stats={getArchiveStats(observations)} />
      </section>

      <LatestCaptures observations={observations.slice(0, 3)} />
      <HowItWorks />
    </div>
  );
}
