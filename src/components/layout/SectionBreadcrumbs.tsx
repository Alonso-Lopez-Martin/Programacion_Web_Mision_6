import { Breadcrumbs } from '@/components/layout/Breadcrumbs';

// Única definición de la miga de sección. Las páginas del slot @breadcrumbs solo indican
// el último elemento (categoría, título de la ficha…).
export function SectionBreadcrumbs({ current }: { current?: string }) {
  return (
    <Breadcrumbs
      items={current ? [{ label: 'Observaciones', href: '/observaciones' }, { label: current }] : [{ label: 'Observaciones' }]}
    />
  );
}
