import { CATEGORIES, type Category } from '@/lib/catalog';

export function CategoryBadge({ category }: { category: Category }) {
  return (
    <span className="inline-flex w-fit items-center rounded-full border border-brand/40 bg-space/80 px-3 py-1 text-xs font-semibold text-brand backdrop-blur">
      {CATEGORIES[category].label}
    </span>
  );
}
