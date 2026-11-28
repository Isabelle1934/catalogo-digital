import type { Dispatch, SetStateAction } from 'react';
import type { ProductVariation } from '../../types';
import { cn } from '../../utils/cn';

interface Props {
  variations: ProductVariation[];
  value: Record<string, string>;
  onChange: Dispatch<SetStateAction<Record<string, string>>>;
  showErrors?: boolean;
}

export function VariationPicker({ variations, value, onChange, showErrors }: Props) {
  return (
    <div className="space-y-5">
      {variations.map((v) => {
        const missing = showErrors && !value[v.name];
        return (
          <fieldset key={v.name}>
            <legend className="mb-2.5 flex items-center gap-2 text-sm font-medium text-stone-800">
              {v.name}
              {value[v.name] && <span className="font-normal text-stone-500">· {value[v.name]}</span>}
              {missing && <span className="text-xs font-medium text-red-600">Selecione uma opção</span>}
            </legend>
            <div className="flex flex-wrap gap-2">
              {v.options.map((opt) => {
                const active = value[v.name] === opt;
                return (
                  <button
                    key={opt}
                    type="button"
                    aria-pressed={active}
                    onClick={() => onChange((prev) => ({ ...prev, [v.name]: opt }))}
                    className={cn(
                      'h-10 min-w-11 rounded-full border px-4 text-sm font-medium transition',
                      active
                        ? 'border-stone-900 bg-stone-900 text-white'
                        : missing
                          ? 'border-red-300 bg-white text-stone-700 hover:border-stone-900'
                          : 'border-stone-200 bg-white text-stone-700 hover:border-stone-900',
                    )}
                  >
                    {opt}
                  </button>
                );
              })}
            </div>
          </fieldset>
        );
      })}
    </div>
  );
}

export function missingVariations(variations: ProductVariation[], value: Record<string, string>): boolean {
  return variations.some((v) => !value[v.name]);
}
