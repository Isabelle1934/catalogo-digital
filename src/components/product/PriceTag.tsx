import type { Product } from '../../types';
import { formatPrice } from '../../utils/format';
import { useStore } from '../../contexts/StoreContext';
import { cn } from '../../utils/cn';

export function PriceTag({ product, size = 'md' }: { product: Product; size?: 'md' | 'lg' }) {
  const { settings } = useStore();
  if (!settings.showPrices || product.price === null) {
    return <span className={cn('font-medium text-stone-500', size === 'lg' ? 'text-lg' : 'text-sm')}>Sob consulta</span>;
  }
  const hasCompare = product.compareAtPrice !== null && product.compareAtPrice > product.price;
  return (
    <span className="flex flex-wrap items-baseline gap-x-2">
      <span className={cn('font-semibold tracking-tight text-stone-900 tabular-nums', size === 'lg' ? 'text-3xl' : 'text-base')}>
        {formatPrice(product.price)}
      </span>
      {hasCompare && (
        <span className={cn('text-stone-400 tabular-nums line-through', size === 'lg' ? 'text-base' : 'text-xs')}>
          {formatPrice(product.compareAtPrice)}
        </span>
      )}
    </span>
  );
}
