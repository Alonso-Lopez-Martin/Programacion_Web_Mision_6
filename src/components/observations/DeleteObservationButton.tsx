'use client';

// Cliente: borra desde la ficha y, si sale bien, vuelve a la galería.
import { ConfirmDelete } from '@/components/observations/ConfirmDelete';
import { useDeleteObservation } from '@/hooks/useDeleteObservation';

export function DeleteObservationButton({ id, title }: { id: string; title: string }) {
  const { remove, isPending, error } = useDeleteObservation({ redirectTo: '/observaciones' });

  return (
    <div className="flex flex-col gap-2 sm:ml-auto">
      <ConfirmDelete
        label="Eliminar captura"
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
  );
}
