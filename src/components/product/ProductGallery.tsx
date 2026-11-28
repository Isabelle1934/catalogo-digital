import { useEffect, useState } from 'react';
import { ChevronLeft, ChevronRight } from 'lucide-react';
import { SafeImage } from '../ui/SafeImage';
import { cn } from '../../utils/cn';

export function ProductGallery({ images, alt }: { images: string[]; alt: string }) {
  const [active, setActive] = useState(0);
  const list = images.length ? images : [''];

  useEffect(() => setActive(0), [images]);

  const go = (dir: 1 | -1) => setActive((i) => (i + dir + list.length) % list.length);

  return (
    <div className="flex flex-col-reverse gap-3 md:flex-row md:gap-4">
      {list.length > 1 && (
        <div className="scrollbar-none flex gap-3 overflow-x-auto md:max-h-[640px] md:w-20 md:flex-col md:overflow-y-auto">
          {list.map((src, i) => (
            <button
              key={`${src}-${i}`}
              type="button"
              onClick={() => setActive(i)}
              aria-label={`Ver imagem ${i + 1}`}
              aria-current={i === active}
              className={cn(
                'shrink-0 overflow-hidden rounded-xl ring-2 ring-offset-2 transition',
                i === active ? 'ring-stone-900' : 'opacity-60 ring-transparent hover:opacity-100',
              )}
            >
              <SafeImage src={src} alt="" wrapperClassName="size-16 md:size-20" />
            </button>
          ))}
        </div>
      )}
      <div className="group relative flex-1">
        <SafeImage
          key={list[active]}
          src={list[active]}
          alt={alt}
          wrapperClassName="aspect-[4/5] w-full rounded-3xl animate-fade-in"
          fallbackLabel="Imagem indisponível"
        />
        {list.length > 1 && (
          <>
            <button
              type="button"
              onClick={() => go(-1)}
              aria-label="Imagem anterior"
              className="absolute top-1/2 left-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-800 shadow-sm backdrop-blur transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronLeft className="size-5" />
            </button>
            <button
              type="button"
              onClick={() => go(1)}
              aria-label="Próxima imagem"
              className="absolute top-1/2 right-3 flex size-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-stone-800 shadow-sm backdrop-blur transition hover:bg-white md:opacity-0 md:group-hover:opacity-100"
            >
              <ChevronRight className="size-5" />
            </button>
            <div className="absolute bottom-4 left-1/2 flex -translate-x-1/2 gap-1.5 md:hidden">
              {list.map((_, i) => (
                <span key={i} className={cn('h-1.5 rounded-full bg-white transition-all', i === active ? 'w-5' : 'w-1.5 opacity-60')} />
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
}
