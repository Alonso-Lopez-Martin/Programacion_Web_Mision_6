'use client';

import { useLayoutEffect, useRef } from 'react';
import { FIELD_LABELS } from '@/lib/schemas/observationSchema';

interface ErrorSummaryProps {
  errors: { field: string; message: string }[];
  onSelect: (field: string) => void;
  revision: number;
}

// Resumen de errores. Recibe el foco y se lleva a la vista EN CADA envío fallido (la prop
// `revision` cambia en cada envío). El desplazamiento se hace aquí dentro, cuando el elemento
// ya está montado, para que funcione también la PRIMERA vez: antes se lanzaba desde el
// formulario, cuando este resumen aún no existía en el DOM, y el scroll no llegaba.
export function ErrorSummary({ errors, onSelect, revision }: ErrorSummaryProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    el.focus({ preventScroll: true });
    // En el primer envío se insertan este resumen y los mensajes de error de cada campo, y la
    // página se mueve durante varios fotogramas: mantenemos el resumen fijo arriba hasta que
    // se asienta (salto instantáneo, no interrumpible).
    let raf = 0;
    let frames = 12;
    const pin = () => {
      el.scrollIntoView({ block: 'start' });
      if (frames-- > 0) raf = requestAnimationFrame(pin);
    };
    raf = requestAnimationFrame(pin);
    return () => cancelAnimationFrame(raf);
  }, [revision]);

  return (
    <div
      ref={ref}
      tabIndex={-1}
      aria-labelledby="resumen-errores-titulo"
      className="scroll-mt-24 rounded-xl border border-danger-border bg-danger-surface p-4 focus:outline-none focus:ring-2 focus:ring-danger"
    >
      <h2 id="resumen-errores-titulo" className="font-semibold text-danger">
        Revisa {errors.length === 1 ? 'el campo marcado' : `los ${errors.length} campos marcados`} antes de publicar
      </h2>
      <ul className="mt-2 flex flex-col gap-1 text-sm">
        {errors.map(({ field, message }) => (
          <li key={field}>
            <button
              type="button"
              onClick={() => onSelect(field)}
              className="text-left text-ink underline decoration-danger/60 underline-offset-2 hover:text-danger focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-danger"
            >
              <strong>{FIELD_LABELS[field] ?? field}:</strong> {message}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
