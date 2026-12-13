import { Suspense, type ReactNode } from 'react';
import { ArchiveStatus, ArchiveStatusSkeleton } from '@/components/layout/ArchiveStatus';

// Cabecera común de la sección (la pinta el layout anidado): migas que llegan del slot
// @breadcrumbs y el estado del archivo. El estado va en su propio Suspense y, si su lectura
// falla, se degrada solo él: el error.tsx de /observaciones no envuelve al layout, así que un
// fallo aquí tumbaría toda la sección en vez de dejar que cada página muestre el suyo.
export function SectionHeader({ breadcrumbs }: { breadcrumbs: ReactNode }) {
  return (
    <div className="flex flex-col gap-3 border-b border-border pb-4 md:flex-row md:items-center md:justify-between">
      {breadcrumbs}
      <Suspense fallback={<ArchiveStatusSkeleton />}>
        <ArchiveStatus />
      </Suspense>
    </div>
  );
}
