import Link from 'next/link';
import { Telescope } from 'lucide-react';
import { NavLink } from '@/components/layout/NavLink';

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b border-border bg-surface/80 backdrop-blur">
      <div className="mx-auto flex w-full max-w-6xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
        <Link href="/" className="group flex items-center gap-2 font-display text-lg font-bold tracking-tight">
          <Telescope aria-hidden="true" className="size-6 text-brand transition-transform group-hover:-rotate-12" />
          <span>
            Red de Astrofotografía <span className="text-brand">Ciudadana</span>
          </span>
        </Link>
        <nav aria-label="Principal">
          <ul className="flex flex-wrap items-center gap-1 text-sm">
            <li>
              <NavLink href="/" exact>
                Inicio
              </NavLink>
            </li>
            <li>
              <NavLink href="/observaciones">Galería</NavLink>
            </li>
            <li>
              <NavLink href="/observaciones/nueva" highlight>
                Publicar captura
              </NavLink>
            </li>
          </ul>
        </nav>
      </div>
    </header>
  );
}
