import Link from 'next/link';
import { SearchX } from 'lucide-react';
import { buttonClasses } from '@/components/ui/buttonClasses';

export default function ObservacionNotFound() {
  return (
    <div className="flex flex-col items-center gap-4 rounded-panel border border-border bg-surface-card/70 px-6 py-14 text-center">
      <SearchX aria-hidden="true" className="size-14 text-brand" />
      <h1 className="font-display text-2xl font-bold sm:text-3xl">Esta observación se ha perdido en el espacio</h1>
      <p className="max-w-prose text-ink-muted">
        No hay ninguna captura con esa dirección. Puede que su autor la haya retirado del archivo o que el enlace esté
        incompleto.
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/observaciones" className={buttonClasses('primary')}>
          Volver a la galería
        </Link>
        <Link href="/observaciones/nueva" className={buttonClasses('secondary')}>
          Publicar una captura
        </Link>
      </div>
    </div>
  );
}
