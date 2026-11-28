import { Link } from 'react-router-dom';
import { ArrowUpRight } from 'lucide-react';
import type { Category } from '../../types';
import { SafeImage } from '../ui/SafeImage';
import { pluralize } from '../../utils/format';

export function CategoryCard({ category, count, index = 0 }: { category: Category; count: number; index?: number }) {
  return (
    <Link
      to={`/produtos?categoria=${category.slug}`}
      className="group animate-fade-up relative block overflow-hidden rounded-2xl"
      style={{ animationDelay: `${index * 60}ms` }}
    >
      <SafeImage
        src={category.image}
        alt={category.name}
        wrapperClassName="aspect-[3/4] sm:aspect-[4/5]"
        className="transition-transform duration-700 ease-out group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-linear-to-t from-stone-950/75 via-stone-950/10 to-transparent" />
      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-4 sm:p-5">
        <div className="min-w-0 text-white">
          <h3 className="line-clamp-2 font-display text-lg leading-tight font-medium sm:text-xl">{category.name}</h3>
          <p className="text-xs text-white/75">{pluralize(count, 'produto', 'produtos')}</p>
        </div>
        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-white/90 text-stone-900 transition group-hover:rotate-45 group-hover:bg-white">
          <ArrowUpRight className="size-4" />
        </span>
      </div>
    </Link>
  );
}
