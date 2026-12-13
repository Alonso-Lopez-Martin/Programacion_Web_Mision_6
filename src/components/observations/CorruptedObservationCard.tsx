import { ShieldAlert } from 'lucide-react';
import type { CorruptedObservationReport } from '@/lib/schemas/observationSchema';

// Registro guardado que no cumple el esquema Zod: se enseña qué falla en vez de pintarlo.
export function CorruptedObservationCard({ report }: { report: CorruptedObservationReport }) {
  return (
    <article className="flex flex-1 flex-col gap-3 border-l-4 border-danger bg-danger-surface/60 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-danger-surface px-3 py-1 text-xs font-bold uppercase tracking-wide text-danger">
          <ShieldAlert aria-hidden="true" className="size-4" />
          Bloqueado por Zod
        </span>
        <code className="break-all text-xs text-ink-muted">ID: {report.rawId}</code>
      </div>
      <h3 className="font-display text-lg font-semibold">{report.rawTitle}</h3>
      <p className="text-sm text-ink-muted">
        Este registro del archivo no cumple el esquema y no se muestra como observación. Campos con problemas:
      </p>
      <ul className="list-disc space-y-1 pl-5 text-sm text-danger">
        {report.issues.map((issue) => (
          <li key={issue}>{issue}</li>
        ))}
      </ul>
    </article>
  );
}
