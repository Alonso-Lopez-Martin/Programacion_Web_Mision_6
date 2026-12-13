'use client';

// Cliente: formulario de corrección con React Hook Form. Solo envía los campos que el
// usuario ha cambiado (dirtyFields), que es justo lo que admite el PATCH.
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, type FieldPath } from 'react-hook-form';
import { FormField } from '@/components/form/FormField';
import { controlClasses } from '@/components/form/fieldStyles';
import { Alert } from '@/components/ui/Alert';
import { Button } from '@/components/ui/Button';
import { useUpdateObservation } from '@/hooks/useUpdateObservation';
import { CATEGORIES, CATEGORY_VALUES } from '@/lib/catalog';
import {
  EDITABLE_FIELDS,
  editObservationFormSchema,
  type EditObservationValues,
  type UpdateObservationInput,
} from '@/lib/schemas/observationSchema';

interface EditObservationFormProps {
  id: string;
  initialValues: EditObservationValues;
  onSaved: (saved: EditObservationValues) => void;
  onCancel: () => void;
}

export function EditObservationForm({ id, initialValues, onSaved, onCancel }: EditObservationFormProps) {
  const { register, handleSubmit, setError, formState } = useForm<EditObservationValues>({
    resolver: zodResolver(editObservationFormSchema),
    defaultValues: initialValues,
  });
  const { errors, dirtyFields, isSubmitting, isDirty } = formState;
  const { update, error } = useUpdateObservation(id);

  const onValid = async (values: EditObservationValues) => {
    const changes = Object.fromEntries(
      EDITABLE_FIELDS.filter((field) => dirtyFields[field]).map((field) => [field, values[field]]),
    ) as UpdateObservationInput;
    const outcome = await update(changes);
    if (outcome.ok) {
      const { title, category, country, location, notes } = outcome.observation;
      onSaved({ title, category, country, location, notes });
      return;
    }
    outcome.issues
      .filter((issue) => (EDITABLE_FIELDS as readonly string[]).includes(issue.path))
      .forEach((issue) => setError(issue.path as FieldPath<EditObservationValues>, { type: 'server', message: issue.message }));
  };

  // Errores del servidor que no pertenecen a un campo editable (p. ej. una regla cruzada
  // sobre la exposición al cambiar de categoría) se muestran juntos en el aviso.
  const otherIssues = error?.issues.filter((issue) => !(EDITABLE_FIELDS as readonly string[]).includes(issue.path)) ?? [];

  return (
    <form noValidate onSubmit={handleSubmit(onValid)} className="flex flex-col gap-4" aria-labelledby="editar-titulo">
      <h2 id="editar-titulo" className="font-display text-lg font-semibold">
        Corregir datos de la ficha
      </h2>
      <FormField id="edit-title" label="Título *" error={errors.title?.message}>
        {(a11y) => <input {...a11y} type="text" className={controlClasses} {...register('title')} />}
      </FormField>
      <FormField id="edit-category" label="Categoría *" error={errors.category?.message}>
        {(a11y) => (
          <select {...a11y} className={controlClasses} {...register('category')}>
            {CATEGORY_VALUES.map((value) => (
              <option key={value} value={value}>
                {CATEGORIES[value].label}
              </option>
            ))}
          </select>
        )}
      </FormField>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="edit-country" label="País *" error={errors.country?.message}>
          {(a11y) => <input {...a11y} type="text" className={controlClasses} {...register('country')} />}
        </FormField>
        <FormField id="edit-location" label="Región u observatorio *" error={errors.location?.message}>
          {(a11y) => <input {...a11y} type="text" className={controlClasses} {...register('location')} />}
        </FormField>
      </div>
      <FormField id="edit-notes" label="Notas de campo *" error={errors.notes?.message}>
        {(a11y) => <textarea {...a11y} rows={4} className={controlClasses} {...register('notes')} />}
      </FormField>

      {error && (
        <Alert tone={error.isDemoMode ? 'warning' : 'danger'} role="alert">
          <p>{error.message}</p>
          {otherIssues.length > 0 && (
            <ul className="mt-2 list-disc pl-5">
              {otherIssues.map((issue) => (
                <li key={`${issue.path}-${issue.message}`}>{issue.message}</li>
              ))}
            </ul>
          )}
        </Alert>
      )}

      <div className="flex flex-wrap gap-3">
        <Button type="submit" disabled={isSubmitting || !isDirty}>
          {isSubmitting ? 'Guardando…' : 'Guardar cambios'}
        </Button>
        <Button variant="ghost" onClick={onCancel}>
          Cancelar
        </Button>
      </div>
    </form>
  );
}
