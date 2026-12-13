'use client';

// Cliente: envuelve una tarjeta renderizada en el servidor (children) y le añade el
// borrado optimista. La tarjeta en sí sigue siendo un Server Component.
import type { ReactNode } from 'react';
import { ConfirmDelete } from '@/components/observations/ConfirmDelete';
import { useDeleteObservation } from '@/hooks/useDeleteObservation';

interface DeletableItemProps {
  id: string;
  title: string;
  label: string;
  children: ReactNode;
}

export function DeletableItem({ id, title, label, children }: DeletableItemProps) {
  const { remove, isPending, isRemoved, error } = useDeleteObservation();

  if (isRemoved) {
    return (
      <li className="sr-only" role="status">
        «{title}» eliminada del archivo.
      </li>
    );
  }

  return (
    <li className="flex flex-col overflow-hidden rounded-panel border border-border bg-surface-card shadow-lg shadow-space/40">
      {children}
      <div className="mt-auto flex flex-col gap-2 border-t border-border px-4 py-3">
        <ConfirmDelete
          label={label}
          confirmQuestion={`¿Borrar «${title}»?`}
          isPending={isPending}
          onConfirm={() => remove(id)}
        />
        {error && (
          <p role="alert" className="text-sm text-danger">
            {error}
          </p>
        )}
      </div>
    </li>
  );
}
