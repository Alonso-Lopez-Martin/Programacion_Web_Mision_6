import type { Ref } from 'react';
import { FIELD_LABELS } from '@/lib/schemas/observationSchema';

interface ErrorSummaryProps {
  errors: { field: string; message: string }[];
  onSelect: (field: string) => void;
  ref?: Ref<HTMLDivElement>;
}

// Resumen de errores: recibe el foco al aparecer (lo mueve ObservationForm) para que el
// lector de pantalla lo lea, y cada error es un botón que lleva al campo.
export function ErrorSummary({ errors, onSelect, ref }: ErrorSummaryProps) {
  return (
    <div
      ref={ref}
      tabIndex={-1}
      aria-labelledby="resumen-errores-titulo"
      className="rounded-xl border border-danger-border bg-danger-surface p-4 focus:outline-none focus:ring-2 focus:ring-danger"
    >
      <h2 id="resumen-errores-titulo" className="font-semibold text-danger">
        Revisa {errors.length === 1 ? 'el campo marcado' : `los ${errors.length} campos marcados`} antes de publicar
      </h2>
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {errors.map(({ field, message }) => (
          <li key={field}>
            <button
              type="button"
              onClick={() => onSelect(field)}
              className="text-left text-ink underline decoration-danger/60 underline-offset-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              <strong>{FIELD_LABELS[field] ?? field}:</strong> {message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
