import Link from 'next/link';
import { FilterPendingHint } from '@/components/observations/FilterPendingHint';
import { CATEGORIES, CATEGORY_VALUES, type Category } from '@/lib/catalog';
import { cn } from '@/lib/cn';

interface CategoryFilterProps {
  active: Category | null;
  counts: Partial<Record<Category, number>>;
}

// El filtro son enlaces normales con `?categoria=`: funciona sin JavaScript, la URL se puede
// compartir y la página vuelve a cargar los datos en el servidor.
export function CategoryFilter({ active, counts }: CategoryFilterProps) {
  const options = [
    { value: null, label: 'Todas', href: '/observaciones' },
    ...CATEGORY_VALUES.map((value) => ({
      value,
      label: CATEGORIES[value].label,
      href: `/observaciones?categoria=${value}`,
    })),
  ];

  return (
    <nav aria-label="Filtrar por categoría">
      <ul className="flex flex-wrap gap-2">
        {options.map((option) => {
          const isActive = option.value === active;
          const count = option.value ? (counts[option.value] ?? 0) : undefined;
          return (
            <li key={option.href}>
              <Link
                href={option.href}
                scroll={false}
                aria-current={isActive ? 'page' : undefined}
                className={cn(
                  'inline-flex min-h-11 items-center gap-2 rounded-full border px-4 text-sm font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
                  isActive
                    ? 'border-brand bg-brand text-brand-contrast'
                    : 'border-border-strong bg-surface-card text-ink-muted hover:border-brand hover:text-ink',
                )}
              >
                {option.label}
                {count !== undefined && <span className="text-xs opacity-75">({count})</span>}
                <FilterPendingHint />
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
