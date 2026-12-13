import { Clock, Gauge, MoonStar, Timer } from 'lucide-react';
import { EQUIPMENT_LABELS, formatCaptureDate } from '@/lib/catalog';
import type { PublicObservation } from '@/lib/schemas/observationSchema';

type Telemetry = Pick<PublicObservation, 'capturedAt' | 'equipment' | 'exposureSeconds' | 'bortleScale'>;

export function TelemetryChips({ observation }: { observation: Telemetry }) {
  const chips = [
    { icon: Clock, label: 'Fecha de la toma', value: formatCaptureDate(observation.capturedAt) },
    { icon: MoonStar, label: 'Equipo', value: EQUIPMENT_LABELS[observation.equipment] },
    { icon: Timer, label: 'Exposición', value: `${observation.exposureSeconds} s` },
    { icon: Gauge, label: 'Cielo', value: `Bortle ${observation.bortleScale}` },
  ];

  return (
    <ul className="flex flex-wrap gap-2" aria-label="Telemetría de la toma">
      {chips.map(({ icon: Icon, label, value }) => (
        <li
          key={label}
          className="inline-flex items-center gap-1.5 rounded-full bg-surface-subtle px-3 py-1 text-xs text-ink-muted"
        >
          <Icon aria-hidden="true" className="size-3.5 text-brand" />
          <span className="sr-only">{label}: </span>
          {value}
        </li>
      ))}
    </ul>
  );
}
