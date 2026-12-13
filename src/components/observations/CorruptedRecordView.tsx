import type { CorruptedObservationReport } from '@/lib/schemas/observationSchema';
import { CorruptedObservationCard } from '@/components/observations/CorruptedObservationCard';

// Vista de la ficha cuando el registro existe pero no cumple el esquema (409 en el API).
// Se separa de la página para que [slug]/page.tsx no lleve JSX de este caso en línea.
export function CorruptedRecordView({ report }: { report: CorruptedObservationReport }) {
  return (
    <div className="flex max-w-3xl flex-col gap-4">
      <h1 className="font-display text-3xl font-bold">Registro con datos corruptos</h1>
      <p className="text-ink-muted">
        Esta observación existe en el archivo, pero lo que hay guardado no cumple el esquema, así que no se
        muestra como captura.
      </p>
      <div className="overflow-hidden rounded-panel border border-danger-border">
        <CorruptedObservationCard report={report} />
      </div>
    </div>
  );
}
