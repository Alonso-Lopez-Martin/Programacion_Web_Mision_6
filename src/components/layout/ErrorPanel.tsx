'use client';

// Cliente: usa useEffect/useRef para mover el foco al título del error.
// Contenido común de los límites de error: anuncia el fallo, mueve el foco al título
// y ofrece reintentar. Usa `retry` (Next 16): vuelve a pedir al servidor los Server
// Components del segmento. `reset` solo volvería a pintar lo que ya había en el cliente,
// y un fallo al leer el archivo en el servidor se repetiría igual.
import Link from 'next/link';
import { useEffect, useRef } from 'react';
import { Button } from '@/components/ui/Button';
import { buttonClasses } from '@/components/ui/buttonClasses';

interface ErrorPanelProps {
  error: Error & { digest?: string };
  retry: () => void;
  title: string;
  description: string;
  backHref?: string;
  backLabel?: string;
}

export function ErrorPanel({
  error,
  retry,
  title,
  description,
  backHref = '/',
  backLabel = 'Volver al inicio',
}: ErrorPanelProps) {
  const headingRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    console.error(error);
    headingRef.current?.focus();
  }, [error]);

  return (
    <div role="alert" className="flex flex-col items-start gap-4 rounded-panel border border-danger-border bg-danger-surface p-6">
      <h1 ref={headingRef} tabIndex={-1} className="font-display text-2xl font-bold text-danger focus:outline-none">
        {title}
      </h1>
      <p className="max-w-prose text-ink-muted">{description}</p>
      <div className="flex flex-wrap gap-3">
        <Button onClick={retry}>Reintentar</Button>
        <Link href={backHref} className={buttonClasses('secondary')}>
          {backLabel}
        </Link>
      </div>
    </div>
  );
}
