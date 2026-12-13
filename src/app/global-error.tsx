'use client';

// Último recurso: sustituye al layout raíz si es él quien falla, así que debe
// incluir sus propias etiquetas <html> y <body>.
import { ErrorPanel } from '@/components/layout/ErrorPanel';
import './globals.css';

export default function GlobalError({ error, retry }: { error: Error & { digest?: string }; retry: () => void }) {
  return (
    <html lang="es">
      <body className="min-h-dvh bg-surface font-sans text-ink antialiased">
        <main className="mx-auto w-full max-w-3xl px-4 py-section sm:px-6">
          <ErrorPanel
            error={error}
            retry={retry}
            title="La Red de Astrofotografía no ha podido arrancar"
            description="Ha ocurrido un error inesperado al cargar la aplicación. Prueba a reintentar en unos segundos."
          />
        </main>
      </body>
    </html>
  );
}
