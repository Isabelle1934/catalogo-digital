import { useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ImagePlus, Link2, Star, Trash2, Upload } from 'lucide-react';
import { Button } from '../ui/Button';
import { SafeImage } from '../ui/SafeImage';
import { useToast } from '../../contexts/ToastContext';
import { fileToCompressedDataUrl, isValidImageUrl, probeImage } from '../../utils/image';
import { cn } from '../../utils/cn';

/** Hook compartilhado: adicionar imagem por URL (validada) ou por upload local (comprimido). */
function useImageSource(onAdd: (src: string) => void, maxSize?: number) {
  const toast = useToast();
  const [url, setUrl] = useState('');
  const [error, setError] = useState<string>();
  const [checking, setChecking] = useState(false);
  const [uploading, setUploading] = useState(false);

  const addUrl = async () => {
    const v = url.trim();
    if (!v) return setError('Cole o endereço da imagem.');
    if (!isValidImageUrl(v)) return setError('URL inválida. Use um endereço começando com https://');
    setChecking(true);
    const ok = await probeImage(v);
    setChecking(false);
    if (!ok) return setError('Não foi possível carregar a imagem deste endereço.');
    setError(undefined);
    setUrl('');
    onAdd(v);
  };

  const addFiles = async (files: FileList | null) => {
    if (!files?.length) return;
    setUploading(true);
    try {
      for (const file of Array.from(files)) {
        onAdd(await fileToCompressedDataUrl(file, maxSize));
      }
    } catch (err) {
      toast.error('Falha no upload', err instanceof Error ? err.message : undefined);
    } finally {
      setUploading(false);
    }
  };

  return { url, setUrl: (v: string) => (setUrl(v), setError(undefined)), error, checking, uploading, addUrl, addFiles };
}

function SourceControls({
  source,
  multiple,
}: {
  source: ReturnType<typeof useImageSource>;
  multiple?: boolean;
}) {
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <div className="space-y-2">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative flex-1">
          <Link2 className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
          <input
            value={source.url}
            onChange={(e) => source.setUrl(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === 'Enter') {
                e.preventDefault();
                source.addUrl();
              }
            }}
            placeholder="https://exemplo.com/imagem.jpg"
            aria-label="URL da imagem"
            aria-invalid={!!source.error || undefined}
            className={cn(
              'h-11 w-full rounded-xl border bg-white pr-3 pl-10 text-sm outline-none focus:border-stone-900',
              source.error ? 'border-red-400' : 'border-stone-200',
            )}
          />
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" onClick={source.addUrl} loading={source.checking} className="flex-1 rounded-xl sm:flex-none">
            Usar URL
          </Button>
          <Button
            variant="secondary"
            onClick={() => fileRef.current?.click()}
            loading={source.uploading}
            icon={<Upload className="size-4" />}
            className="flex-1 rounded-xl sm:flex-none"
          >
            Enviar
          </Button>
        </div>
        <input
          ref={fileRef}
          type="file"
          accept="image/*"
          multiple={multiple}
          className="hidden"
          onChange={(e) => {
            source.addFiles(e.target.files);
            e.target.value = '';
          }}
        />
      </div>
      {source.error ? (
        <p className="text-xs font-medium text-red-600">{source.error}</p>
      ) : (
        <p className="text-xs text-stone-500">
          Prefira URLs: imagens enviadas são comprimidas e salvas no navegador, que tem espaço limitado (~5 MB).
        </p>
      )}
    </div>
  );
}

/** Campo de imagem única (logotipo, banner, categoria). */
export function ImageInput({
  label,
  value,
  onChange,
  aspect = 'aspect-video',
  maxSize,
  contain,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
  aspect?: string;
  maxSize?: number;
  contain?: boolean;
}) {
  const source = useImageSource(onChange, maxSize);
  return (
    <div className="space-y-2">
      <p className="text-sm font-medium text-stone-800">{label}</p>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-start">
        <div className={cn('relative w-full shrink-0 overflow-hidden rounded-xl border border-stone-200 bg-stone-50 sm:w-48', aspect)}>
          {value ? (
            <>
              <SafeImage
                src={value}
                alt=""
                wrapperClassName="absolute inset-0 bg-stone-50"
                className={contain ? 'object-contain p-3' : undefined}
                fallbackLabel="Imagem inválida"
              />
              <button
                type="button"
                onClick={() => onChange('')}
                className="absolute top-2 right-2 rounded-full bg-white/95 p-1.5 text-stone-600 shadow-sm hover:text-red-600"
                aria-label="Remover imagem"
              >
                <Trash2 className="size-4" />
              </button>
            </>
          ) : (
            <div className="absolute inset-0 flex items-center justify-center text-stone-300">
              <ImagePlus className="size-7" />
            </div>
          )}
        </div>
        <div className="min-w-0 flex-1">
          <SourceControls source={source} />
        </div>
      </div>
    </div>
  );
}

/** Lista de imagens do produto: a primeira é a capa. */
export function ImageListInput({ value, onChange, error }: { value: string[]; onChange: (v: string[]) => void; error?: string }) {
  const latest = useRef(value);
  latest.current = value;
  const source = useImageSource((src) => onChange([...latest.current, src]));

  const move = (from: number, to: number) => {
    const next = [...value];
    const [item] = next.splice(from, 1);
    next.splice(to, 0, item);
    onChange(next);
  };

  return (
    <div className="space-y-3">
      {value.length > 0 ? (
        <ul className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {value.map((src, i) => (
            <li key={`${i}-${src.slice(0, 64)}`} className="group relative">
              <SafeImage src={src} alt={`Imagem ${i + 1}`} wrapperClassName="aspect-square rounded-xl border border-stone-200" fallbackLabel="Imagem inválida" />
              {i === 0 && (
                <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-full bg-stone-900 px-2 py-0.5 text-[10px] font-semibold text-white">
                  <Star className="size-3" /> Capa
                </span>
              )}
              <div className="absolute inset-x-2 bottom-2 flex justify-between gap-1">
                <div className="flex gap-1">
                  <IconBtn label="Mover para a esquerda" disabled={i === 0} onClick={() => move(i, i - 1)}>
                    <ArrowLeft className="size-3.5" />
                  </IconBtn>
                  <IconBtn label="Mover para a direita" disabled={i === value.length - 1} onClick={() => move(i, i + 1)}>
                    <ArrowRight className="size-3.5" />
                  </IconBtn>
                </div>
                <IconBtn label="Remover imagem" danger onClick={() => onChange(value.filter((_, j) => j !== i))}>
                  <Trash2 className="size-3.5" />
                </IconBtn>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <div
          className={cn(
            'flex flex-col items-center justify-center rounded-xl border border-dashed py-8 text-center',
            error ? 'border-red-300 bg-red-50/40' : 'border-stone-300 bg-stone-50',
          )}
        >
          <ImagePlus className="size-7 text-stone-400" />
          <p className="mt-2 text-sm text-stone-500">Nenhuma imagem adicionada</p>
        </div>
      )}
      {error && <p className="text-xs font-medium text-red-600">{error}</p>}
      <SourceControls source={source} multiple />
    </div>
  );
}

function IconBtn({
  children,
  label,
  onClick,
  disabled,
  danger,
}: {
  children: React.ReactNode;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        'flex size-7 items-center justify-center rounded-full bg-white/95 text-stone-700 shadow-sm transition disabled:opacity-40',
        danger ? 'hover:text-red-600' : 'hover:text-stone-900',
      )}
    >
      {children}
    </button>
  );
}
