import { SectionBreadcrumbs } from '@/components/layout/SectionBreadcrumbs';
import { CATEGORIES, parseCategoryParam } from '@/lib/catalog';

// Migas de la galería: añaden la categoría filtrada si es válida.
export default async function GalleryBreadcrumbs({ searchParams }: PageProps<'/observaciones'>) {
  const { category } = parseCategoryParam((await searchParams).categoria);
  return <SectionBreadcrumbs current={category ? CATEGORIES[category].label : undefined} />;
}
