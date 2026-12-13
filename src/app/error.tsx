'use client';

// Cliente: límite de error de la raíz. Cubre la portada (que también lee el archivo)
// y cualquier página sin un error.tsx más cercano; la cabecera y el pie siguen visibles.
import { ErrorPanel } from '@/components/layout/ErrorPanel';

export default function RootError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <div className="mx-auto w-full max-w-3xl px-4 py-section sm:px-6">
      <ErrorPanel
        error={error}
        retry={retry}
        title="La telemetría del archivo no responde"
        description="No hemos podido preparar esta página. Si el archivo de observaciones está dañado o el servidor ha fallado puntualmente, reintentar suele bastar."
      />
    </div>
  );
}
