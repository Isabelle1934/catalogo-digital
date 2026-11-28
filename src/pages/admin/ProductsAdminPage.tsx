import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Copy, Eye, Package, Pencil, Plus, Search, Star, Trash2 } from 'lucide-react';
import type { Product } from '../../types';
import { useStore } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { usePageTitle } from '../../hooks';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import { ButtonLink } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/Misc';
import { Select } from '../../components/ui/Form';
import { SafeImage } from '../../components/ui/SafeImage';
import { formatPrice } from '../../utils/format';
import { normalizeSearch } from '../../utils/string';
import { cn } from '../../utils/cn';

type StatusFilter = 'all' | 'available' | 'unavailable' | 'featured';

export function ProductsAdminPage() {
  usePageTitle('Produtos');
  const { products, categories, getCategory, deleteProduct, toggleProductFlag, addProduct } = useStore();
  const toast = useToast();
  const confirm = useConfirm();
  const [query, setQuery] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [status, setStatus] = useState<StatusFilter>('all');

  const filtered = useMemo(() => {
    const q = normalizeSearch(query.trim());
    return products.filter((p) => {
      if (q && !normalizeSearch(`${p.name} ${p.sku}`).includes(q)) return false;
      if (categoryId && p.categoryId !== (categoryId === '__none' ? '' : categoryId)) return false;
      if (status === 'available' && !p.available) return false;
      if (status === 'unavailable' && p.available) return false;
      if (status === 'featured' && !p.featured) return false;
      return true;
    });
  }, [products, query, categoryId, status]);

  const run = (fn: () => void, success: string) => {
    try {
      fn();
      toast.success(success);
    } catch (err) {
      toast.error('Não foi possível salvar', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async (p: Product) => {
    const ok = await confirm({
      title: 'Excluir produto?',
      description: (
        <>
          <strong className="text-stone-800">{p.name}</strong> será removido permanentemente do catálogo. Esta ação não pode ser desfeita.
        </>
      ),
      confirmLabel: 'Excluir',
    });
    if (ok) run(() => deleteProduct(p.id), 'Produto excluído');
  };

  const handleDuplicate = (p: Product) => {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { id, slug, createdAt, updatedAt, ...rest } = p;
    run(() => addProduct({ ...rest, name: `${p.name} (cópia)`, featured: false, sku: '' }), 'Produto duplicado');
  };

  return (
    <>
      <AdminPageHeader
        title="Produtos"
        description={`${products.length} produtos cadastrados`}
        actions={
          <ButtonLink to="/admin/produtos/novo" icon={<Plus className="size-4" />}>
            Novo produto
          </ButtonLink>
        }
      />

      <div className="mb-4 grid gap-3 sm:grid-cols-[1fr_200px_180px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por nome ou código"
            aria-label="Buscar produtos"
            className="h-11 w-full rounded-xl border border-stone-200 bg-white pr-3 pl-10 text-sm outline-none focus:border-stone-900"
          />
        </div>
        <Select aria-label="Filtrar por categoria" value={categoryId} onChange={(e) => setCategoryId(e.target.value)}>
          <option value="">Todas as categorias</option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
          <option value="__none">Sem categoria</option>
        </Select>
        <Select aria-label="Filtrar por status" value={status} onChange={(e) => setStatus(e.target.value as StatusFilter)}>
          <option value="all">Todos os status</option>
          <option value="available">Disponíveis</option>
          <option value="unavailable">Indisponíveis</option>
          <option value="featured">Em destaque</option>
        </Select>
      </div>

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Package />}
          title={products.length ? 'Nenhum produto encontrado' : 'Nenhum produto cadastrado'}
          description={products.length ? 'Ajuste a busca ou os filtros.' : 'Cadastre o primeiro produto do seu catálogo.'}
          action={!products.length && <ButtonLink to="/admin/produtos/novo">Cadastrar produto</ButtonLink>}
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {/* Cabeçalho (desktop) */}
          <div className="hidden grid-cols-[minmax(0,1fr)_140px_120px_100px_100px_150px] gap-4 border-b border-stone-100 bg-stone-50/70 px-5 py-3 text-xs font-semibold tracking-wide text-stone-500 uppercase md:grid">
            <span>Produto</span>
            <span>Categoria</span>
            <span>Preço</span>
            <span>Disponível</span>
            <span>Destaque</span>
            <span className="text-right">Ações</span>
          </div>
          <ul className="divide-y divide-stone-100">
            {filtered.map((p) => (
              <li
                key={p.id}
                className="grid grid-cols-[1fr_auto] items-center gap-x-4 gap-y-3 px-4 py-4 transition hover:bg-stone-50/60 md:grid-cols-[minmax(0,1fr)_140px_120px_100px_100px_150px] md:px-5"
              >
                <Link to={`/admin/produtos/${p.id}`} className="flex min-w-0 items-center gap-3">
                  <SafeImage src={p.images[0]} alt="" wrapperClassName="size-12 shrink-0 rounded-lg" />
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-stone-900">{p.name}</p>
                    <p className="truncate text-xs text-stone-500">
                      {p.sku ? `Cód. ${p.sku}` : 'Sem código'}
                      <span className="md:hidden"> · {formatPrice(p.price)}</span>
                    </p>
                  </div>
                </Link>
                <span className="hidden truncate text-sm text-stone-600 md:block">{getCategory(p.categoryId)?.name ?? '—'}</span>
                <span className="hidden text-sm text-stone-900 tabular-nums md:block">{formatPrice(p.price)}</span>
                <div className="col-span-2 flex items-center justify-between gap-2 md:contents">
                  <div className="flex gap-2 md:contents">
                    <Toggle
                      on={p.available}
                      label={p.available ? 'Sim' : 'Não'}
                      ariaLabel={`Disponibilidade de ${p.name}`}
                      onClick={() => run(() => toggleProductFlag(p.id, 'available'), p.available ? 'Marcado como indisponível' : 'Marcado como disponível')}
                    />
                    <button
                      onClick={() => run(() => toggleProductFlag(p.id, 'featured'), p.featured ? 'Removido dos destaques' : 'Adicionado aos destaques')}
                      aria-pressed={p.featured}
                      aria-label={`Destaque de ${p.name}`}
                      className="flex w-fit items-center gap-1.5 rounded-full px-2 py-1 text-xs font-medium text-stone-500 hover:bg-stone-100"
                    >
                      <Star className={cn('size-4', p.featured ? 'fill-amber-400 text-amber-400' : 'text-stone-300')} />
                      <span className="md:hidden">Destaque</span>
                    </button>
                  </div>
                  <div className="flex justify-end gap-1">
                    <IconLink to={`/produto/${p.slug}`} label="Ver na loja" external>
                      <Eye className="size-4" />
                    </IconLink>
                    <IconButton label="Duplicar" onClick={() => handleDuplicate(p)}>
                      <Copy className="size-4" />
                    </IconButton>
                    <IconLink to={`/admin/produtos/${p.id}`} label="Editar">
                      <Pencil className="size-4" />
                    </IconLink>
                    <IconButton label="Excluir" danger onClick={() => handleDelete(p)}>
                      <Trash2 className="size-4" />
                    </IconButton>
                  </div>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}
    </>
  );
}

function Toggle({ on, label, ariaLabel, onClick }: { on: boolean; label: string; ariaLabel: string; onClick: () => void }) {
  return (
    <button
      role="switch"
      aria-checked={on}
      aria-label={ariaLabel}
      onClick={onClick}
      className="flex w-fit items-center gap-2 rounded-full px-1 py-1 text-xs font-medium text-stone-600"
    >
      <span className={cn('relative h-5 w-9 rounded-full transition-colors', on ? 'bg-emerald-500' : 'bg-stone-300')}>
        <span className={cn('absolute top-0.5 left-0.5 size-4 rounded-full bg-white shadow transition-transform', on && 'translate-x-4')} />
      </span>
      {label}
    </button>
  );
}

const iconBtn = 'flex size-9 items-center justify-center rounded-full text-stone-500 transition hover:bg-stone-100 hover:text-stone-900';

function IconButton({ label, onClick, danger, children }: { label: string; onClick: () => void; danger?: boolean; children: React.ReactNode }) {
  return (
    <button onClick={onClick} aria-label={label} title={label} className={cn(iconBtn, danger && 'hover:bg-red-50 hover:text-red-600')}>
      {children}
    </button>
  );
}

function IconLink({ to, label, external, children }: { to: string; label: string; external?: boolean; children: React.ReactNode }) {
  return (
    <Link to={to} aria-label={label} title={label} className={iconBtn} target={external ? '_blank' : undefined}>
      {children}
    </Link>
  );
}
