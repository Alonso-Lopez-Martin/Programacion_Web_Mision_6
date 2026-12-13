import { Suspense } from 'react';
import { ArchiveStatus, ArchiveStatusSkeleton } from '@/components/layout/ArchiveStatus';

// Cabecera común de la sección (la pinta el layout anidado): el estado del archivo. Va en su
// propio Suspense y, si su lectura falla, se degrada solo él: el error.tsx de /observaciones no
// envuelve al layout, así que un fallo aquí tumbaría toda la sección en vez de dejar que cada
// página muestre el suyo.
export function SectionHeader() {
  return (
    <div className="flex justify-end border-b border-border pb-4">
      <Suspense fallback={<ArchiveStatusSkeleton />}>
        <ArchiveStatus />
      </Suspense>
    </div>
  );
}
