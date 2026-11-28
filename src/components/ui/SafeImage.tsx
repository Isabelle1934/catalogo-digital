import { useEffect, useState, type ImgHTMLAttributes } from 'react';
import { ImageOff } from 'lucide-react';
import { cn } from '../../utils/cn';

interface SafeImageProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src'> {
  src?: string;
  /** Classes do contêiner (que define o tamanho/proporção) */
  wrapperClassName?: string;
  fallbackLabel?: string;
}

/**
 * Imagem com estado de carregamento (skeleton) e tratamento de erro:
 * URLs inválidas ou quebradas exibem um placeholder elegante em vez do ícone quebrado.
 */
export function SafeImage({ src, alt = '', className, wrapperClassName, fallbackLabel, ...rest }: SafeImageProps) {
  const [status, setStatus] = useState<'loading' | 'loaded' | 'error'>(src ? 'loading' : 'error');

  useEffect(() => setStatus(src ? 'loading' : 'error'), [src]);

  return (
    <div
      className={cn(
        'overflow-hidden',
        // evita conflito de classes quando o chamador define posição ou fundo próprios
        !/\b(absolute|fixed)\b/.test(wrapperClassName ?? '') && 'relative',
        !/\bbg-/.test(wrapperClassName ?? '') && 'bg-stone-100',
        wrapperClassName,
      )}
    >
      {status === 'loading' && <div className="absolute inset-0 animate-pulse bg-linear-to-br from-stone-100 to-stone-200" />}
      {status === 'error' ? (
        <div className="absolute inset-0 flex flex-col items-center justify-center gap-2 text-stone-400">
          <ImageOff className="size-7" strokeWidth={1.5} />
          {fallbackLabel && <span className="px-4 text-center text-xs">{fallbackLabel}</span>}
        </div>
      ) : (
        <img
          src={src}
          alt={alt}
          loading="lazy"
          decoding="async"
          onLoad={() => setStatus('loaded')}
          onError={() => setStatus('error')}
          className={cn(
            'size-full object-cover transition-opacity duration-500',
            status === 'loaded' ? 'opacity-100' : 'opacity-0',
            className,
          )}
          {...rest}
        />
      )}
    </div>
  );
}
