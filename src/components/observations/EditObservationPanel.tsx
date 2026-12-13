'use client';

// Cliente: abre y cierra el formulario de corrección y gestiona el foco al guardar o cancelar.
// Guarda la ficha que devuelve el PATCH (ya normalizada por Zod) para nombrar el título tal
// como quedó guardado y partir de esos datos si se reabre el formulario.
import { PencilLine } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { EditObservationForm } from '@/components/observations/EditObservationForm';
import { Button } from '@/components/ui/Button';
import type { EditObservationValues } from '@/lib/schemas/observationSchema';

type PanelState = 'closed' | 'editing' | 'saved';

export function EditObservationPanel({ id, values }: { id: string; values: EditObservationValues }) {
  const [state, setState] = useState<PanelState>('closed');
  const [saved, setSaved] = useState<EditObservationValues | null>(null);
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
          initialValues={saved ?? values}
          onSaved={(result) => {
            setSaved(result);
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
      {state === 'saved' && saved && (
        <p ref={savedRef} tabIndex={-1} role="status" className="text-sm text-success focus:outline-none">
          Cambios guardados en «{saved.title}»: la ficha ya muestra los datos corregidos.
        </p>
      )}
    </div>
  );
}
