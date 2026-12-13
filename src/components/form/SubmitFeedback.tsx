'use client';

// Cliente: mueve el foco al mensaje de éxito para anunciarlo y ofrece reintentar.
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { observationPath } from '@/lib/routes';
import type { CreateState } from '@/hooks/useCreateObservation';

interface SubmitFeedbackProps {
  state: CreateState;
  isSubmitting: boolean;
  onRetry: () => void;
  onPublishAnother: () => void;
}

export function SubmitFeedback({ state, isSubmitting, onRetry, onPublishAnother }: SubmitFeedbackProps) {
  const successRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (state.status === 'success') successRef.current?.focus();
  }, [state.status]);

  if (state.status === 'success') {
    return (
      <Alert tone="success" ref={successRef} tabIndex={-1} role="status" className="flex flex-col gap-3 focus:outline-none focus:ring-2 focus:ring-success">
        <p>
          <strong>Observación publicada.</strong> «{state.created.title}» ya forma parte del archivo ciudadano.
        </p>
        <div className="flex flex-wrap gap-3">
          <Link href={observationPath(state.created.slug)} className="font-semibold underline underline-offset-2">
            Ver su ficha
          </Link>
          <Link href="/observaciones" className="font-semibold underline underline-offset-2">
            Ir a la galería
          </Link>
          <button type="button" onClick={onPublishAnother} className="font-semibold underline underline-offset-2">
            Publicar otra
          </button>
        </div>
      </Alert>
    );
  }

  if (state.status !== 'error') return null;

  if (state.error.isDemoMode) {
    return (
      <Alert tone="warning" role="alert">
        <strong>Versión de demostración.</strong> {state.error.message} Tus datos siguen en el formulario.
      </Alert>
    );
  }

  return (
    <Alert tone="danger" role="alert" className="flex flex-wrap items-center justify-between gap-3">
      <span>{state.error.message}</span>
      {state.error.issues.length === 0 && (
        <Button variant="secondary" disabled={isSubmitting} onClick={onRetry}>
          {isSubmitting ? 'Reintentando…' : 'Reintentar envío'}
        </Button>
      )}
    </Alert>
  );
}
