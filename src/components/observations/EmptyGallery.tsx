import Link from 'next/link';
import { Orbit } from 'lucide-react';
import { buttonClasses } from '@/components/ui/buttonClasses';
import { CATEGORIES, type Category } from '@/lib/catalog';

// Estado vacío con explicación y salidas claras, distinto si hay un filtro activo.
export function EmptyGallery({ category }: { category: Category | null }) {
  const label = category ? CATEGORIES[category].label.toLowerCase() : null;

  return (
    <div className="flex flex-col items-center gap-4 rounded-panel border border-dashed border-border-strong bg-surface-card/60 px-6 py-12 text-center">
      <Orbit aria-hidden="true" className="size-14 animate-[spin_18s_linear_infinite] text-brand" />
      <h2 className="font-display text-xl font-semibold">
        {label ? `Todavía nadie ha publicado capturas de ${label}` : 'El archivo está esperando su primera captura'}
      </h2>
      <p className="max-w-prose text-sm text-ink-muted">
        {label
          ? 'Prueba con otra categoría o sé la primera persona en aportar una observación de este tipo.'
          : 'Sube una astrofotografía con su telemetría (equipo, exposición y escala Bortle) para estrenar la red.'}
      </p>
      <div className="flex flex-wrap justify-center gap-3">
        <Link href="/observaciones/nueva" className={buttonClasses('primary')}>
          Publicar una captura
        </Link>
        {category && (
          <Link href="/observaciones" className={buttonClasses('secondary')}>
            Ver todas las categorías
          </Link>
        )}
      </div>
    </div>
  );
}
