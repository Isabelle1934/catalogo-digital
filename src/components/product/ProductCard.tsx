import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Eye, HeartPlus } from 'lucide-react';
import type { Product } from '../../types';
import { useStore } from '../../contexts/StoreContext';
import { SafeImage } from '../ui/SafeImage';
import { Badge } from '../ui/Misc';
import { PriceTag } from './PriceTag';
import { QuickAddModal } from './QuickAddModal';
import { useAddToList } from './useAddToList';
import { discountPercent } from '../../services/productQuery';

export function ProductCard({ product, index = 0 }: { product: Product; index?: number }) {
  const { getCategory } = useStore();
  const addToList = useAddToList();
  const [quickAdd, setQuickAdd] = useState(false);
  const category = getCategory(product.categoryId);
  const discount = discountPercent(product);
  const href = `/produto/${product.slug}`;

  const handleAdd = () => {
    if (product.variations.length) setQuickAdd(true);
    else addToList(product, {}, 1);
  };

  return (
    <article
      className="group animate-fade-up flex flex-col"
      style={{ animationDelay: `${Math.min(index, 8) * 40}ms` }}
    >
      <div className="relative">
        <Link to={href} className="block overflow-hidden rounded-2xl" aria-label={product.name}>
          <SafeImage
            src={product.images[0]}
            alt={product.name}
            wrapperClassName="aspect-[4/5] rounded-2xl"
            className={`transition-transform duration-700 ease-out group-hover:scale-[1.04] ${product.available ? '' : 'grayscale-[40%]'}`}
            fallbackLabel="Imagem indisponível"
          />
          {product.images[1] && (
            <img
              src={product.images[1]}
              alt=""
              aria-hidden="true"
              loading="lazy"
              onError={(e) => (e.currentTarget.style.display = 'none')}
              className="absolute inset-0 size-full rounded-2xl object-cover opacity-0 transition-opacity duration-500 group-hover:opacity-100"
            />
          )}
        </Link>

        <div className="pointer-events-none absolute top-3 left-3 flex flex-col items-start gap-1.5">
          {!product.available && <Badge tone="dark">Indisponível</Badge>}
          {product.available && product.isNew && <Badge className="bg-white text-stone-900 shadow-sm">Novo</Badge>}
          {product.available && discount && <Badge tone="accent">-{discount}%</Badge>}
        </div>

        <div className="absolute inset-x-3 bottom-3 flex gap-2 transition-all duration-300 sm:translate-y-2 sm:opacity-0 sm:group-hover:translate-y-0 sm:group-hover:opacity-100 sm:group-focus-within:translate-y-0 sm:group-focus-within:opacity-100">
          <Link
            to={href}
            className="hidden h-10 flex-1 items-center justify-center gap-1.5 rounded-full bg-white/95 text-xs font-semibold text-stone-900 shadow-sm backdrop-blur transition hover:bg-white sm:flex"
          >
            <Eye className="size-4" />
            Detalhes
          </Link>
          <button
            type="button"
            onClick={handleAdd}
            disabled={!product.available}
            className="ml-auto flex size-10 items-center justify-center gap-1.5 rounded-full bg-brand text-xs font-semibold text-brand-fg shadow-sm transition hover:opacity-90 disabled:hidden sm:ml-0 sm:h-10 sm:w-auto sm:flex-1 sm:disabled:flex sm:disabled:cursor-not-allowed sm:disabled:opacity-60"
            aria-label={`Adicionar ${product.name} à lista de interesse`}
          >
            <HeartPlus className="size-4" />
            <span className="hidden sm:inline">{product.available ? 'Adicionar' : 'Esgotado'}</span>
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-1 flex-col px-0.5">
        {category && <p className="text-[11px] font-semibold tracking-[0.14em] text-stone-400 uppercase">{category.name}</p>}
        <h3 className="mt-1 line-clamp-1 text-[15px] font-medium text-stone-900">
          <Link to={href} className="hover:underline hover:underline-offset-4">
            {product.name}
          </Link>
        </h3>
        {product.shortDescription && <p className="mt-1 line-clamp-2 text-sm text-stone-500">{product.shortDescription}</p>}
        <div className="mt-2.5 flex items-center justify-between gap-2">
          <PriceTag product={product} />
          <span className={`flex items-center gap-1.5 text-xs ${product.available ? 'text-emerald-700' : 'text-stone-400'}`}>
            <span className={`size-1.5 rounded-full ${product.available ? 'bg-emerald-500' : 'bg-stone-300'}`} />
            {product.available ? 'Disponível' : 'Indisponível'}
          </span>
        </div>
      </div>

      {quickAdd && <QuickAddModal product={product} onClose={() => setQuickAdd(false)} />}
    </article>
  );
}

export function ProductGrid({ products }: { products: Product[] }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
      {products.map((p, i) => (
        <ProductCard key={p.id} product={p} index={i} />
      ))}
    </div>
  );
}

export function ProductGridSkeleton({ count = 8 }: { count?: number }) {
  return (
    <div className="grid grid-cols-2 gap-x-4 gap-y-10 sm:gap-x-6 lg:grid-cols-3 xl:grid-cols-4">
      {Array.from({ length: count }, (_, i) => (
        <div key={i} className="animate-pulse">
          <div className="aspect-[4/5] rounded-2xl bg-stone-200/70" />
          <div className="mt-4 h-3 w-1/3 rounded bg-stone-200/70" />
          <div className="mt-2 h-4 w-3/4 rounded bg-stone-200/70" />
          <div className="mt-3 h-4 w-1/4 rounded bg-stone-200/70" />
        </div>
      ))}
    </div>
  );
}
