import { useState } from 'react';
import { useStore } from '../../contexts/StoreContext';
import { cn } from '../../utils/cn';

/** Logotipo da loja; quando não há imagem (ou ela falha), exibe um monograma com o nome. */
export function StoreLogo({ className, showName = true, light = false }: { className?: string; showName?: boolean; light?: boolean }) {
  const { settings } = useStore();
  const [failed, setFailed] = useState(false);
  const initials = settings.name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join('');

  return (
    <span className={cn('flex min-w-0 items-center gap-2.5', className)}>
      {settings.logo && !failed ? (
        <img
          src={settings.logo}
          alt={settings.name}
          onError={() => setFailed(true)}
          className="h-9 w-auto max-w-[140px] shrink-0 object-contain"
        />
      ) : (
        <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-brand font-display text-sm font-semibold text-brand-fg">
          {initials || 'L'}
        </span>
      )}
      {showName && (
        <span className={cn('truncate font-display text-lg font-semibold tracking-tight', light ? 'text-white' : 'text-stone-900')}>
          {settings.name}
        </span>
      )}
    </span>
  );
}
