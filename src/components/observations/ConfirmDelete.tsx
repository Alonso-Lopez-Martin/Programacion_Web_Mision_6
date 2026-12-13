'use client';

// Cliente: guarda el paso intermedio de confirmación («¿Borrar?») antes de lanzar el DELETE.
import { useState } from 'react';
import { Button } from '@/components/ui/Button';

interface ConfirmDeleteProps {
  label: string;
  confirmQuestion: string;
  isPending: boolean;
  onConfirm: () => void;
}

export function ConfirmDelete({ label, confirmQuestion, isPending, onConfirm }: ConfirmDeleteProps) {
  const [confirming, setConfirming] = useState(false);

  if (!confirming) {
    return (
      <Button variant="ghost" className="px-3" disabled={isPending} onClick={() => setConfirming(true)}>
        {isPending ? 'Borrando…' : label}
      </Button>
    );
  }

  return (
    <div role="group" aria-label={confirmQuestion} className="flex flex-wrap items-center gap-2">
      <span className="text-sm text-ink-muted">{confirmQuestion}</span>
      <Button
        variant="danger"
        className="px-3"
        autoFocus
        onClick={() => {
          setConfirming(false);
          onConfirm();
        }}
      >
        Sí, borrar
      </Button>
      <Button variant="ghost" className="px-3" onClick={() => setConfirming(false)}>
        Cancelar
      </Button>
    </div>
  );
}
