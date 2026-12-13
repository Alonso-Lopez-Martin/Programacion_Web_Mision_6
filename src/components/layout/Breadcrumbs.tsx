import Link from 'next/link';
import { Fragment } from 'react';

export interface Crumb {
  label: string;
  href?: string;
}

// Server Component: cada página le pasa sus migas (la ficha, con el título real de la
// observación). El último elemento es la página actual.
export function Breadcrumbs({ items }: { items: Crumb[] }) {
  const trail: Crumb[] = [{ label: 'Inicio', href: '/' }, ...items];

  return (
    <nav aria-label="Migas de pan" className="text-sm text-ink-muted">
      <ol className="flex flex-wrap items-center gap-2">
        {trail.map((crumb, index) => {
          const isCurrent = index === trail.length - 1;
          return (
            <Fragment key={`${crumb.label}-${index}`}>
              {index > 0 && <li aria-hidden="true">/</li>}
              <li className="min-w-0">
                {isCurrent || !crumb.href ? (
                  <span aria-current={isCurrent ? 'page' : undefined} className="line-clamp-1 text-ink">
                    {crumb.label}
                  </span>
                ) : (
                  <Link href={crumb.href} className="hover:text-brand">
                    {crumb.label}
                  </Link>
                )}
              </li>
            </Fragment>
          );
        })}
      </ol>
    </nav>
  );
}
