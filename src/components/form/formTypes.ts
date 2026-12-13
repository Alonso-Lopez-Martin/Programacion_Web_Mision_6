import { useFormContext } from 'react-hook-form';
import type { ObservationFormInput, ObservationFormValues } from '@/lib/schemas/observationSchema';

// Acceso tipado al formulario desde los fieldsets hijos (FormProvider en ObservationForm).
export function useObservationFormContext() {
  return useFormContext<ObservationFormInput, unknown, ObservationFormValues>();
}
