// Hook de cliente: `client-only` hace fallar el build si se importa desde un Server Component.
import 'client-only';
import { useRouter } from 'next/navigation';
import { useOptimistic, useState, useTransition } from 'react';
import { deleteObservationRequest } from '@/lib/api-client';

interface DeleteOptions {
  // Tras borrar, navega a esta ruta (p. ej. desde la ficha vuelve a la galería).
  redirectTo?: string;
}

// Borrado optimista: el elemento se oculta al instante mientras dura la acción.
// - Si el DELETE va bien, la navegación/refresco se lanza dentro de la misma acción, así
//   el elemento sigue oculto hasta que llegan los Server Components sin él.
// - Si falla, la acción termina, `useOptimistic` vuelve solo al valor real y se muestra el error.
export function useDeleteObservation({ redirectTo }: DeleteOptions = {}) {
  const router = useRouter();
  const [isPending, startTransition] = useTransition();
  const [isRemoved, setIsRemoved] = useOptimistic(false);
  const [error, setError] = useState<string | null>(null);

  function remove(id: string) {
    setError(null);
    startTransition(async () => {
      setIsRemoved(true);
      try {
        await deleteObservationRequest(id);
      } catch (err) {
        setError(err instanceof Error ? err.message : 'No se pudo eliminar el registro.');
        return;
      }
      // Tras un await, las actualizaciones deben envolverse otra vez en startTransition
      // para seguir formando parte de la acción.
      startTransition(() => {
        if (redirectTo) router.push(redirectTo);
        router.refresh();
      });
    });
  }

  return { remove, isPending, isRemoved, error };
}
