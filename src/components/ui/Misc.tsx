import type { ReactNode } from 'react';
import { Loader2 } from 'lucide-react';
import { cn } from '../../utils/cn';

type BadgeTone = 'neutral' | 'success' | 'danger' | 'accent' | 'dark' | 'info';

const badgeTones: Record<BadgeTone, string> = {
  neutral: 'bg-stone-100 text-stone-700',
  success: 'bg-emerald-50 text-emerald-700 ring-1 ring-emerald-600/15 ring-inset',
  danger: 'bg-red-50 text-red-700 ring-1 ring-red-600/15 ring-inset',
  accent: 'bg-accent text-accent-fg',
  dark: 'bg-stone-900 text-white',
  info: 'bg-sky-50 text-sky-700 ring-1 ring-sky-600/15 ring-inset',
};

export function Badge({ tone = 'neutral', children, className }: { tone?: BadgeTone; children: ReactNode; className?: string }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold tracking-wide uppercase',
        badgeTones[tone],
        className,
      )}
    >
      {children}
    </span>
  );
}

export function Spinner({ className, label = 'Carregando' }: { className?: string; label?: string }) {
  return (
    <span role="status" className="inline-flex items-center gap-2 text-stone-500">
      <Loader2 className={cn('size-5 animate-spin', className)} />
      <span className="sr-only">{label}</span>
    </span>
  );
}

export function PageLoader() {
  return (
    <div className="flex min-h-[60vh] items-center justify-center">
      <Spinner className="size-7" />
    </div>
  );
}

interface EmptyStateProps {
  icon: ReactNode;
  title: string;
  description?: string;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, description, action, className }: EmptyStateProps) {
  return (
    <div
      className={cn(
        'animate-fade-up flex flex-col items-center rounded-2xl border border-dashed border-stone-300 bg-white/60 px-6 py-16 text-center',
        className,
      )}
    >
      <div className="flex size-14 items-center justify-center rounded-full bg-stone-100 text-stone-500 [&>svg]:size-6">{icon}</div>
      <h3 className="mt-4 text-base font-semibold text-stone-900">{title}</h3>
      {description && <p className="mt-1.5 max-w-sm text-sm text-stone-500">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}

export function SectionHeading({
  eyebrow,
  title,
  description,
  action,
}: {
  eyebrow?: string;
  title: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <div className="mb-8 flex flex-col gap-4 sm:mb-10 sm:flex-row sm:items-end sm:justify-between">
      <div className="max-w-2xl">
        {eyebrow && <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent uppercase">{eyebrow}</p>}
        <h2 className="font-display text-3xl font-medium tracking-tight text-stone-900 sm:text-4xl">{title}</h2>
        {description && <p className="mt-3 text-stone-600">{description}</p>}
      </div>
      {action}
    </div>
  );
}
