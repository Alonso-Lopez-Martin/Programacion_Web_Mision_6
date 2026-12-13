'use client';

// Cliente: los límites de error de Next son Error Boundaries de React.
import { ErrorPanel } from '@/components/layout/ErrorPanel';

export default function ObservacionesError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <ErrorPanel
      error={error}
      retry={retry}
      title="Se ha perdido la señal con el archivo"
      description="No hemos podido leer las observaciones guardadas. Puede ser un fallo puntual del servidor o que el archivo de datos esté dañado. Prueba a reintentar; si sigue fallando, vuelve más tarde."
    />
  );
}
