import { FormField } from '@/components/form/FormField';
import { controlClasses, fieldsetClasses, legendClasses } from '@/components/form/fieldStyles';
import { useObservationFormContext } from '@/components/form/formTypes';
import { EQUIPMENT_LABELS, EQUIPMENT_VALUES } from '@/lib/catalog';

export function TelemetryFieldset() {
  const { register, formState: { errors } } = useObservationFormContext();

  return (
    <fieldset className={fieldsetClasses}>
      <legend className={legendClasses}>3. Telemetría de la toma</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="equipment" label="Equipo óptico *" error={errors.equipment?.message} className="sm:col-span-2">
          {(a11y) => (
            <select {...a11y} className={controlClasses} {...register('equipment')}>
              {EQUIPMENT_VALUES.map((value) => (
                <option key={value} value={value}>
                  {EQUIPMENT_LABELS[value]}
                </option>
              ))}
            </select>
          )}
        </FormField>
        <FormField id="exposureSeconds" label="Exposición total (s) *" hint="Entre 1 y 7200 segundos." error={errors.exposureSeconds?.message}>
          {(a11y) => <input {...a11y} type="number" inputMode="decimal" min={1} max={7200} className={controlClasses} {...register('exposureSeconds', { valueAsNumber: true })} />}
        </FormField>
        <FormField id="bortleScale" label="Escala Bortle (1-9) *" hint="1 = cielo virgen, 9 = ciudad." error={errors.bortleScale?.message}>
          {(a11y) => <input {...a11y} type="number" inputMode="numeric" min={1} max={9} className={controlClasses} {...register('bortleScale', { valueAsNumber: true })} />}
        </FormField>
      </div>
    </fieldset>
  );
}
