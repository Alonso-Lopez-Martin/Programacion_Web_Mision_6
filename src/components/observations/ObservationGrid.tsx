import { DeletableItem } from '@/components/observations/DeletableItem';
import { ObservationCard } from '@/components/observations/ObservationCard';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

export function ObservationGrid({ observations }: { observations: PublicObservation[] }) {
  return (
    <ul className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
      {observations.map((observation) => (
        <DeletableItem key={observation.id} id={observation.id} title={observation.title} label="Eliminar captura">
          <ObservationCard observation={observation} />
        </DeletableItem>
      ))}
    </ul>
  );
}
