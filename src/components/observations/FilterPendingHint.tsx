'use client';

// Cliente: `useLinkStatus` solo existe en el navegador. Muestra un punto animado en el
// filtro pulsado mientras el servidor prepara la nueva lista.
import { useLinkStatus } from 'next/link';

export function FilterPendingHint() {
  const { pending } = useLinkStatus();
  if (!pending) return null;
  return (
    <span role="status" className="inline-flex items-center">
      <span aria-hidden="true" className="size-2 animate-ping rounded-full bg-current" />
      <span className="sr-only">Cargando…</span>
    </span>
  );
}
