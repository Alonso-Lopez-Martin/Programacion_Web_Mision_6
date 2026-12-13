// Esqueleto que se muestra mientras el servidor lee el archivo de observaciones.
export default function Loading() {
  return (
    <div role="status" aria-live="polite" className="flex flex-col gap-6">
      <span className="sr-only">Cargando observaciones…</span>
      <div aria-hidden="true" className="h-10 w-2/3 max-w-md animate-pulse rounded-lg bg-surface-subtle" />
      <div aria-hidden="true" className="flex flex-wrap gap-2">
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="h-11 w-28 animate-pulse rounded-full bg-surface-subtle" />
        ))}
      </div>
      <div aria-hidden="true" className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }, (_, i) => (
          <div key={i} className="flex flex-col overflow-hidden rounded-panel border border-border bg-surface-card">
            <div className="aspect-4/3 animate-pulse bg-surface-subtle" />
            <div className="flex flex-col gap-3 p-4">
              <div className="h-5 w-3/4 animate-pulse rounded bg-surface-subtle" />
              <div className="h-4 w-1/2 animate-pulse rounded bg-surface-subtle" />
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
