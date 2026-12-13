import { cn } from '@/lib/cn';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';

const VARIANT_CLASSES: Record<ButtonVariant, string> = {
  primary: 'bg-brand text-brand-contrast hover:bg-brand-hover',
  secondary: 'border border-border-strong bg-surface-card text-ink hover:border-brand hover:text-brand',
  ghost: 'text-ink-muted hover:bg-surface-subtle hover:text-ink',
  danger: 'border border-danger-border bg-danger-surface text-danger hover:border-danger',
};

// Clases compartidas por <Button> y por los <Link> que deben verse como botones.
export function buttonClasses(variant: ButtonVariant = 'primary', className?: string) {
  return cn(
    'inline-flex min-h-11 cursor-pointer items-center justify-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-brand focus-visible:ring-offset-2 focus-visible:ring-offset-surface disabled:pointer-events-none disabled:opacity-50',
    VARIANT_CLASSES[variant],
    className,
  );
}
