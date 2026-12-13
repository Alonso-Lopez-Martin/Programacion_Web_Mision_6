import { getArchiveStats } from '@/lib/archive-stats';
import { CATEGORY_VALUES } from '@/lib/catalog';
import { pluralize } from '@/lib/format';
import { listObservations } from '@/lib/observations';

const chipClasses = 'rounded-full bg-surface-subtle px-3 py-1 text-ink-muted';

// Estado del archivo en la cabecera de sección. Se actualiza con router.refresh() y con
// revalidatePath tras publicar, corregir o borrar.
export async function ArchiveStatus() {
  let batch: Awaited<ReturnType<typeof listObservations>>;
  try {
    batch = await listObservations();
  } catch (error) {
    // Dato secundario: se registra y se muestra un aviso discreto; la página de debajo
    // hace su propia lectura y, si falla, enseña su error.tsx con «Reintentar».
    console.error('[SectionHeader] No se pudo leer el estado del archivo:', error);
    return <p className="text-xs text-ink-muted">Estado del archivo no disponible ahora mismo.</p>;
  }

  const stats = getArchiveStats(batch.valid);
  const items = [
    pluralize(stats.total, 'captura validada', 'capturas validadas'),
    pluralize(stats.countries, 'país', 'países'),
    `${stats.categories} de ${CATEGORY_VALUES.length} categorías`,
  ];

  return (
    <ul aria-label="Estado del archivo" className="flex flex-wrap gap-2 text-xs">
      {items.map((item) => (
        <li key={item} className={chipClasses}>
          {item}
        </li>
      ))}
      {batch.corrupted.length > 0 && (
        <li className="rounded-full bg-danger-surface px-3 py-1 text-danger">
          {pluralize(batch.corrupted.length, 'bloqueado', 'bloqueados')} por Zod
        </li>
      )}
    </ul>
  );
}

export function ArchiveStatusSkeleton() {
  return (
    <div aria-hidden="true" className="flex gap-2">
      {Array.from({ length: 3 }, (_, i) => (
        <span key={i} className="h-6 w-24 animate-pulse rounded-full bg-surface-subtle" />
      ))}
    </div>
  );
}
