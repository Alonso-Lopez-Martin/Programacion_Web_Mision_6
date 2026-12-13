import { FormField } from '@/components/form/FormField';
import { controlClasses, fieldsetClasses, legendClasses } from '@/components/form/fieldStyles';
import { useObservationFormContext } from '@/components/form/formTypes';

export function ObserverFieldset() {
  const { register, formState: { errors } } = useObservationFormContext();

  return (
    <fieldset className={fieldsetClasses}>
      <legend className={legendClasses}>1. Quién observa</legend>
      <div className="grid gap-4 sm:grid-cols-2">
        <FormField id="observerName" label="Nombre *" error={errors.observerName?.message}>
          {(a11y) => <input {...a11y} type="text" autoComplete="given-name" placeholder="Ej.: Elena" className={controlClasses} {...register('observerName')} />}
        </FormField>
        <FormField id="observerSurname" label="Apellidos *" error={errors.observerSurname?.message}>
          {(a11y) => <input {...a11y} type="text" autoComplete="family-name" placeholder="Ej.: Vázquez" className={controlClasses} {...register('observerSurname')} />}
        </FormField>
        <FormField id="email" label="Correo electrónico *" hint="Privado: no se publica." error={errors.email?.message}>
          {(a11y) => <input {...a11y} type="email" autoComplete="email" placeholder="nombre@dominio.es" className={controlClasses} {...register('email')} />}
        </FormField>
        <FormField id="phone" label="Teléfono (opcional)" hint="Privado: no se publica." error={errors.phone?.message}>
          {(a11y) => <input {...a11y} type="tel" autoComplete="tel" placeholder="+34 600 112 233" className={controlClasses} {...register('phone')} />}
        </FormField>
      </div>
    </fieldset>
  );
}
