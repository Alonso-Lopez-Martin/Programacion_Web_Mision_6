import type { Metadata } from 'next';
import { BortleGuide } from '@/components/form/BortleGuide';
import { ObservationForm } from '@/components/form/ObservationForm';

export const metadata: Metadata = {
  title: 'Publicar una observación',
  description: 'Envía tu astrofotografía con su telemetría al archivo ciudadano.',
};

// La página es de servidor; solo el formulario (interactivo) es un Client Component.
export default function NuevaObservacionPage() {
  return (
    <div className="grid gap-8 lg:grid-cols-[minmax(0,1fr)_18rem]">
      <div className="flex flex-col gap-6">
        <header className="flex flex-col gap-2">
          <h1 className="font-display text-3xl font-bold sm:text-4xl">Publicar una observación</h1>
          <p className="max-w-prose text-ink-muted">
            Aporta tu captura a la red. Tu correo y tu teléfono se validan para poder contactarte, pero{' '}
            <strong className="text-ink">nunca se publican</strong>.
          </p>
        </header>
        <ObservationForm />
      </div>
      <BortleGuide />
    </div>
  );
}
