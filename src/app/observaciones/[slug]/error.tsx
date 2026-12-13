'use client';

// Cliente: límite de error propio de la ficha. Además de reintentar, ofrece volver a la
// galería (en vez de a la portada).
import { ErrorPanel } from '@/components/layout/ErrorPanel';

export default function ObservacionError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <ErrorPanel
      error={error}
      retry={retry}
      title="No hemos podido abrir esta ficha"
      description="La observación no se ha podido leer del archivo. Reintentar vuelve a pedir los datos al servidor; si el problema sigue, vuelve a la galería."
      backHref="/observaciones"
      backLabel="Volver a la galería"
    />
  );
}
