import { FormField } from '@/components/form/FormField';
import { controlClasses, fieldsetClasses, legendClasses } from '@/components/form/fieldStyles';
import { useObservationFormContext } from '@/components/form/formTypes';
import { CATEGORIES, CATEGORY_VALUES } from '@/lib/catalog';

export function EventFieldset() {
  const { register, formState: { errors } } = useObservationFormContext();

  return (
    <fieldset className={fieldsetClasses}>
      <legend className={legendClasses}>2. Qué y dónde</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="title" label="Título del evento o astro *" error={errors.title?.message}>
          {(a11y) => <input {...a11y} type="text" placeholder="Ej.: Oposición de Júpiter desde Gredos" className={controlClasses} {...register('title')} />}
        </FormField>
        <FormField id="category" label="Categoría *" error={errors.category?.message}>
          {(a11y) => (
            <select {...a11y} className={controlClasses} {...register('category')}>
              {CATEGORY_VALUES.map((value) => (
                <option key={value} value={value}>
                  {CATEGORIES[value].label} ({CATEGORIES[value].hint})
                </option>
              ))}
            </select>
          )}
        </FormField>
      </div>
      <div className="grid gap-4 sm:grid-cols-3">
        <FormField id="country" label="País *" error={errors.country?.message}>
          {(a11y) => <input {...a11y} type="text" autoComplete="country-name" placeholder="Ej.: España" className={controlClasses} {...register('country')} />}
        </FormField>
        <FormField id="location" label="Región u observatorio *" error={errors.location?.message}>
          {(a11y) => <input {...a11y} type="text" placeholder="Ej.: Sierra de Gredos, Ávila" className={controlClasses} {...register('location')} />}
        </FormField>
        <FormField id="capturedAt" label="Fecha y hora local *" error={errors.capturedAt?.message}>
          {(a11y) => <input {...a11y} type="datetime-local" className={controlClasses} {...register('capturedAt')} />}
        </FormField>
      </div>
    </fieldset>
  );
}
