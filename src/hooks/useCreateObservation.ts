// Hook de cliente: `client-only` hace fallar el build si se importa desde un Server Component.
import 'client-only';
import { useRouter } from 'next/navigation';
import { useState } from 'react';
import { ApiError, postObservation, type ApiFieldIssue } from '@/lib/api-client';
import type { ObservationFormValues, PublicObservation } from '@/lib/schemas/observationSchema';

export type CreateState =
  | { status: 'idle' }
  | { status: 'success'; created: PublicObservation }
  | { status: 'error'; error: ApiError };

export type CreateOutcome = { ok: true } | { ok: false; issues: ApiFieldIssue[] };

// Envía la observación al Route Handler y refresca los Server Components para que la
// galería y la portada incluyan la nueva captura.
export function useCreateObservation() {
  const router = useRouter();
  const [state, setState] = useState<CreateState>({ status: 'idle' });

  async function create(values: ObservationFormValues): Promise<CreateOutcome> {
    // La licencia solo se comprueba en el cliente: el POST es estricto y no la admite.
    const { acceptsLicense: _license, ...payload } = values;
    void _license;
    try {
      const created = await postObservation(payload);
      setState({ status: 'success', created });
      router.refresh();
      return { ok: true };
    } catch (err) {
      const error = err instanceof ApiError ? err : new ApiError('Error inesperado al enviar la observación.', 0);
      setState({ status: 'error', error });
      return { ok: false, issues: error.issues };
    }
  }

  return { state, create, clear: () => setState({ status: 'idle' }) };
}
