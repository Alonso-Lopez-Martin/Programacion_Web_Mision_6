'use client';

// Cliente porque necesita `usePathname` para marcar la sección actual con aria-current.
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import type { ReactNode } from 'react';
import { cn } from '@/lib/cn';

interface NavLinkProps {
  href: string;
  children: ReactNode;
  exact?: boolean;
  highlight?: boolean;
}

export function isActivePath(pathname: string, href: string, exact = false): boolean {
  if (exact || href === '/') return pathname === href;
  if (href === '/observaciones') return pathname === href || /^\/observaciones\/(?!nueva$)[^/]+$/.test(pathname);
  return pathname === href || pathname.startsWith(`${href}/`);
}

export function NavLink({ href, children, exact, highlight }: NavLinkProps) {
  const pathname = usePathname();
  const active = isActivePath(pathname, href, exact);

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
