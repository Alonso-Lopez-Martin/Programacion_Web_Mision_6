'use client';

// Cliente: React Hook Form necesita estado, eventos y foco del navegador.
import { zodResolver } from '@hookform/resolvers/zod';
import { useEffect, useRef, useState } from 'react';
import { FormProvider, useForm, type FieldPath } from 'react-hook-form';
import { ErrorSummary } from '@/components/form/ErrorSummary';
import { EventFieldset } from '@/components/form/EventFieldset';
import { MediaFieldset } from '@/components/form/MediaFieldset';
import { ObserverFieldset } from '@/components/form/ObserverFieldset';
import { SubmitFeedback } from '@/components/form/SubmitFeedback';
import { TelemetryFieldset } from '@/components/form/TelemetryFieldset';
import { Button } from '@/components/ui/Button';
import { useCreateObservation } from '@/hooks/useCreateObservation';
import {
  FIELD_LABELS,
  observationFormSchema,
  type ObservationFormInput,
  type ObservationFormValues,
} from '@/lib/schemas/observationSchema';

const DEFAULT_VALUES: ObservationFormInput = {
  observerName: '',
  observerSurname: '',
  email: '',
  phone: '',
  title: '',
  category: 'sistema-solar',
  country: 'España',
  location: '',
  capturedAt: '',
  equipment: 'telescopio',
  exposureSeconds: 60,
  bortleScale: 3,
  imageDataUrl: '',
  notes: '',
  acceptsLicense: false,
};

const FIELD_DOM_IDS: Partial<Record<string, string>> = { imageDataUrl: 'field-imageDataUrl' };

export function ObservationForm() {
  const methods = useForm<ObservationFormInput, unknown, ObservationFormValues>({
    resolver: zodResolver(observationFormSchema),
    defaultValues: DEFAULT_VALUES,
    // El foco va al resumen de errores, no al primer campo (ver focusSummary).
    shouldFocusError: false,
  });
  const { handleSubmit, setError, setFocus, reset, formState } = methods;
  const { state, create, clear } = useCreateObservation();
  const summaryRef = useRef<HTMLDivElement>(null);

  // Cada envío fallido pide mover el foco al resumen; el efecto lo hace tras pintarlo.
  const [summaryFocusRequest, setSummaryFocusRequest] = useState(0);
  const focusSummary = () => setSummaryFocusRequest((n) => n + 1);

  useEffect(() => {
    if (summaryFocusRequest === 0) return;
    const summary = summaryRef.current;
    if (!summary) return;
    // preventScroll evita el salto brusco al enfocar; después, un único scroll suave y
    // tras el reflow (requestAnimationFrame) para que no "suba y vuelva abajo".
    summary.focus({ preventScroll: true });
    const frame = requestAnimationFrame(() =>
      summary.scrollIntoView({ behavior: 'smooth', block: 'center' }),
    );
    return () => cancelAnimationFrame(frame);
  }, [summaryFocusRequest]);

  const onValid = async (values: ObservationFormValues) => {
    const outcome = await create(values);
    if (outcome.ok) {
      reset(DEFAULT_VALUES);
      return;
    }
    // Errores de validación devueltos por el servidor: se pintan en su campo.
    const fieldIssues = outcome.issues.filter((issue) => issue.path in FIELD_LABELS);
    fieldIssues.forEach((issue) =>
      setError(issue.path as FieldPath<ObservationFormInput>, { type: 'server', message: issue.message }),
    );
    if (fieldIssues.length > 0) focusSummary();
  };

  const submit = handleSubmit(onValid, focusSummary);

  const goToField = (field: string) => {
    document.getElementById(FIELD_DOM_IDS[field] ?? field)?.scrollIntoView({ behavior: 'smooth', block: 'center' });
    setFocus(field as FieldPath<ObservationFormInput>);
  };

  const summaryErrors = Object.entries(formState.errors).map(([field, error]) => ({
    field,
    message: String(error?.message ?? 'Valor no válido'),
  }));

  return (
    <FormProvider {...methods}>
      <form
        noValidate
        lang="es"
        onSubmit={submit}
        onChange={() => state.status !== 'idle' && clear()}
        className="flex flex-col gap-6"
      >
        {formState.submitCount > 0 && summaryErrors.length > 0 && (
          <ErrorSummary ref={summaryRef} errors={summaryErrors} onSelect={goToField} />
        )}

        <ObserverFieldset />
        <EventFieldset />
        <TelemetryFieldset />
        <MediaFieldset />

        <div className="flex flex-col gap-4">
          <Button type="submit" disabled={formState.isSubmitting} className="w-full sm:w-fit">
            {formState.isSubmitting ? 'Transmitiendo telemetría…' : 'Publicar en el archivo'}
          </Button>
          <SubmitFeedback
            state={state}
            isSubmitting={formState.isSubmitting}
            onRetry={submit}
          />
        </div>
      </form>
    </FormProvider>
  );
}
