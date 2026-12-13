import type { HTMLAttributes, ReactNode, Ref } from 'react';
import { cn } from '@/lib/cn';

type AlertTone = 'danger' | 'success' | 'warning' | 'info';

const TONE_CLASSES: Record<AlertTone, string> = {
  danger: 'border-danger-border bg-danger-surface text-danger',
  success: 'border-success-border bg-success-surface text-success',
  warning: 'border-warning-border bg-warning-surface text-warning',
  info: 'border-border-strong bg-surface-subtle text-ink',
};

interface AlertProps extends HTMLAttributes<HTMLDivElement> {
  tone: AlertTone;
  children: ReactNode;
  ref?: Ref<HTMLDivElement>;
}

// Caja de aviso visual; el rol ARIA (alert / status) lo decide quien la usa.
export function Alert({ tone, className, children, ...props }: AlertProps) {
  return (
    <div className={cn('rounded-xl border px-4 py-3 text-sm leading-relaxed', TONE_CLASSES[tone], className)} {...props}>
      {children}
    </div>
  );
}
