// Hook de cliente: `client-only` hace fallar el build si se importa desde un Server Component.
import 'client-only';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, patchObservation, type ApiFieldIssue } from '@/lib/api-client';
import type { PublicObservation, UpdateObservationInput } from '@/lib/schemas/observationSchema';

export type UpdateOutcome = { ok: true; observation: PublicObservation } | { ok: false; issues: ApiFieldIssue[] };

// Envía una corrección parcial (PATCH) y refresca la ficha renderizada en el servidor.
// Devuelve la ficha que responde el API (ya normalizada por Zod) para que la interfaz la use
// sin esperar a que llegue el refresco.
export function useUpdateObservation(id: string) {
  const router = useRouter();
  const [error, setError] = useState<ApiError | null>(null);

  async function update(changes: UpdateObservationInput): Promise<UpdateOutcome> {
    setError(null);
    try {
      const observation = await patchObservation(id, changes);
      router.refresh();
      return { ok: true, observation };
    } catch (err) {
      const apiError = err instanceof ApiError ? err : new ApiError('Error inesperado al guardar la corrección.', 0);
      setError(apiError);
      return { ok: false, issues: apiError.issues };
    }
  }

  return { update, error, clearError: () => setError(null) };
}
