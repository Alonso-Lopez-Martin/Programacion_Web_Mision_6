'use client';

// Cliente: abre y cierra el formulario de corrección y gestiona el foco al guardar o cancelar.
// Guarda la ficha que devuelve el PATCH: el aviso nombra el título tal como quedó guardado y,
// si se vuelve a abrir el formulario antes de que llegue el refresco, parte de esos datos.
import { PencilLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EditObservationForm } from '@/components/observations/EditObservationForm';
import { Button } from '@/components/ui/Button';
import type { EditObservationValues } from '@/lib/schemas/observationSchema';

type PanelState = 'closed' | 'editing' | 'saved';

const sameValues = (a: EditObservationValues, b: EditObservationValues) =>
  (Object.keys(a) as (keyof EditObservationValues)[]).every((key) => a[key] === b[key]);

export function EditObservationPanel({ id, values }: { id: string; values: EditObservationValues }) {
  const [state, setState] = useState<PanelState>('closed');
  // `before`: los datos que traía la ficha al guardar. Si siguen iguales, el refresco aún no ha
  // llegado y lo más reciente es la respuesta del PATCH.
  const [saved, setSaved] = useState<{ result: EditObservationValues; before: EditObservationValues } | null>(null);
  const latest = saved && sameValues(saved.before, values) ? saved.result : values;
  const openButtonRef = useRef<HTMLButtonElement>(null);
  const savedRef = useRef<HTMLParagraphElement>(null);

  useEffect(() => {
    if (state === 'saved') savedRef.current?.focus();
  }, [state]);

  if (state === 'editing') {
    return (
      <div className="rounded-panel border border-border bg-surface-card/70 p-4 sm:p-5">
        <EditObservationForm
          id={id}
          initialValues={latest}
          onSaved={(result) => {
            setSaved({ result, before: values });
            setState('saved');
          }}
          onCancel={() => {
            setState('closed');
            requestAnimationFrame(() => openButtonRef.current?.focus());
          }}
        />
      </div>
    );
  }

  return (
    <div className="flex flex-col items-start gap-2">
      <Button ref={openButtonRef} variant="secondary" onClick={() => setState('editing')}>
        <PencilLine aria-hidden="true" className="size-4" />
        Corregir datos
      </Button>
      {state === 'saved' && (
        <p ref={savedRef} tabIndex={-1} role="status" className="text-sm text-success focus:outline-none">
          Cambios guardados en «{saved?.result.title}»: la ficha ya muestra los datos corregidos.
        </p>
      )}
    </div>
  );
}
