import { useEffect, useState } from 'react';
import { Minus, Plus } from 'lucide-react';
import { MAX_QUANTITY } from '../../contexts/CartContext';
import { cn } from '../../utils/cn';

interface Props {
  value: number;
  onChange: (value: number) => void;
  size?: 'sm' | 'md';
  label?: string;
}

export function QuantityStepper({ value, onChange, size = 'md', label = 'Quantidade' }: Props) {
  const [draft, setDraft] = useState(String(value));
  useEffect(() => setDraft(String(value)), [value]);

  const commit = (raw: string) => {
    const n = Math.max(1, Math.min(MAX_QUANTITY, parseInt(raw, 10) || 1));
    setDraft(String(n));
    if (n !== value) onChange(n);
  };

  const btn = cn(
    'flex items-center justify-center text-stone-600 transition hover:bg-stone-100 hover:text-stone-900 disabled:opacity-30 disabled:hover:bg-transparent',
    size === 'sm' ? 'size-8' : 'size-11',
  );

  return (
    <div className="inline-flex items-center overflow-hidden rounded-full border border-stone-200 bg-white" role="group" aria-label={label}>
      <button type="button" className={btn} onClick={() => onChange(value - 1)} disabled={value <= 1} aria-label="Diminuir quantidade">
        <Minus className="size-3.5" />
      </button>
      <input
        inputMode="numeric"
        aria-label={label}
        value={draft}
        onChange={(e) => setDraft(e.target.value.replace(/\D/g, '').slice(0, 3))}
        onBlur={(e) => commit(e.target.value)}
        onKeyDown={(e) => e.key === 'Enter' && commit((e.target as HTMLInputElement).value)}
        className={cn('w-10 bg-transparent text-center text-sm font-semibold tabular-nums outline-none', size === 'sm' ? 'h-8' : 'h-11')}
      />
      <button
        type="button"
        className={btn}
        onClick={() => onChange(value + 1)}
        disabled={value >= MAX_QUANTITY}
        aria-label="Aumentar quantidade"
      >
        <Plus className="size-3.5" />
      </button>
    </div>
  );
}
