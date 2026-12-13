import { SectionBreadcrumbs } from '@/components/layout/SectionBreadcrumbs';

// Respaldo del slot cuando Next no puede saber qué subpágina está activa (p. ej. al recargar).
export default function BreadcrumbsDefault() {
  return <SectionBreadcrumbs />;
}
