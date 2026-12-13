import { Controller } from 'react-hook-form';
import { FormField } from '@/components/form/FormField';
import { ImageDropzone } from '@/components/form/ImageDropzone';
import { controlClasses, fieldsetClasses, legendClasses } from '@/components/form/fieldStyles';
import { useObservationFormContext } from '@/components/form/formTypes';

export function MediaFieldset() {
  const { register, control, formState: { errors } } = useObservationFormContext();

  return (
    <fieldset className={fieldsetClasses}>
      <legend className={legendClasses}>4. Foto y notas de campo</legend>

      {/* Controller pasa `ref` y `onBlur` al input de archivo: setFocus y el resumen de errores llegan a él */}
      <Controller
        name="imageDataUrl"
        control={control}
        render={({ field }) => (
          <ImageDropzone
            name={field.name}
            value={field.value}
            onChange={field.onChange}
            onBlur={field.onBlur}
            inputRef={field.ref}
            errorMessage={errors.imageDataUrl?.message}
          />
        )}
      />

      <FormField id="notes" label="Notas técnicas (seeing, filtros, apilado) *" error={errors.notes?.message}>
        {(a11y) => (
          <textarea
            {...a11y}
            rows={4}
            placeholder="Número de tomas apiladas, filtros, condiciones atmosféricas…"
            className={controlClasses}
            {...register('notes')}
          />
        )}
      </FormField>

      <div className="flex flex-col gap-1.5">
        <label htmlFor="acceptsLicense" className="flex items-start gap-3 text-sm text-ink">
          <input
            id="acceptsLicense"
            type="checkbox"
            aria-invalid={Boolean(errors.acceptsLicense)}
            aria-describedby={errors.acceptsLicense ? 'error-acceptsLicense' : undefined}
            className="mt-0.5 size-5 shrink-0 accent-brand"
            {...register('acceptsLicense')}
          />
          <span>Confirmo que soy autor/a de la toma y autorizo su inclusión bajo licencia abierta en el archivo. *</span>
        </label>
        {errors.acceptsLicense && (
          <p id="error-acceptsLicense" className="text-sm text-danger">
            {errors.acceptsLicense.message}
          </p>
        )}
      </div>
    </fieldset>
  );
}
