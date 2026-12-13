'use client';

// Cliente: `useSelectedLayoutSegments` da la ruta activa bajo el layout raíz para marcar la
// sección con aria-current, sin analizar el pathname con una expresión regular a mano.
import Link from 'next/link';
import { useSelectedLayoutSegments } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  exact?: boolean;
  highlight?: boolean;
}

// La galería (/observaciones) queda activa también en una ficha, pero no en «nueva»; «nueva»
// activa su propio enlace; el inicio solo en «/».
export function isActiveSegment(segments: string[], href: string, exact = false): boolean {
  if (exact || href === '/') return segments.length === 0;
  if (href === '/observaciones') return segments[0] === 'observaciones' && segments[1] !== 'nueva';
  if (href === '/observaciones/nueva') return segments[0] === 'observaciones' && segments[1] === 'nueva';
  return segments[0] === href.slice(1);
}

export function NavLink({ href, children, exact = false, highlight }: NavLinkProps) {
  const segments = useSelectedLayoutSegments();
  const active = isActiveSegment(segments, href, exact);

  return (
    <Link
      href={href}
      aria-current={active ? 'page' : undefined}
      className={cn(
        'inline-flex min-h-11 items-center rounded-lg px-3 font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand',
        highlight
          ? 'bg-brand text-brand-contrast hover:bg-brand-hover'
          : 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
        active && !highlight && 'bg-surface-subtle text-ink',
        active && highlight && 'ring-2 ring-brand-hover ring-offset-2 ring-offset-surface',
      )}
    >
      {children}
    </Link>
  );
}
