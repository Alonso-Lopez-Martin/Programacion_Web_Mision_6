import { CorruptedObservationCard } from '@/components/observations/CorruptedObservationCard';
import { DeletableItem } from '@/components/observations/DeletableItem';
import { pluralize } from '@/lib/format';
import type { CorruptedObservationReport } from '@/lib/schemas/observationSchema';

export function CorruptedSection({ reports }: { reports: CorruptedObservationReport[] }) {
  if (reports.length === 0) return null;

  return (
    <section aria-labelledby="corruptos-titulo" className="flex flex-col gap-4 rounded-panel border border-danger-border bg-danger-surface/40 p-4 sm:p-6">
      <div>
        <h2 id="corruptos-titulo" className="font-display text-xl font-semibold text-danger">
          Defensa activa: {pluralize(reports.length, 'registro')} con datos corruptos
        </h2>
        <p className="mt-1 text-sm text-ink-muted">
          Al leer el archivo, cada registro pasa por <code>safeParse</code>. Los que no cumplen el esquema se
          apartan aquí en lugar de romper la galería. Puedes purgarlos del archivo.
        </p>
      </div>
      <ul className="grid gap-4 md:grid-cols-2">
        {reports.map((report) => (
          <DeletableItem key={report.rawId} id={report.rawId} title={report.rawTitle} label="Purgar registro corrupto">
            <CorruptedObservationCard report={report} />
          </DeletableItem>
        ))}
      </ul>
    </section>
  );
}
