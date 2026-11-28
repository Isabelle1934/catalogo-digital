import { useEffect, useMemo, useState, type ReactNode } from 'react';
import { useSearchParams } from 'react-router-dom';
import { PackageSearch, Search, X } from 'lucide-react';
import type { SortOption } from '../types';
import { useStore } from '../contexts/StoreContext';
import { useDebounce, usePageTitle } from '../hooks';
import { queryProducts } from '../services/productQuery';
import { ProductGrid } from '../components/product/ProductCard';
import { Button } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Misc';
import { Select, Switch } from '../components/ui/Form';
import { cn } from '../utils/cn';
import { pluralize } from '../utils/format';

const PAGE_SIZE = 12;

const sortOptions: { value: SortOption; label: string }[] = [
  { value: 'relevance', label: 'Relevância' },
  { value: 'price-asc', label: 'Menor preço' },
  { value: 'price-desc', label: 'Maior preço' },
  { value: 'newest', label: 'Mais recentes' },
  { value: 'name', label: 'Nome (A–Z)' },
];

const isSort = (v: string | null): v is SortOption => sortOptions.some((o) => o.value === v);

export function ProductsPage() {
  const { products, categories } = useStore();
  const [params, setParams] = useSearchParams();

  const categorySlug = params.get('categoria') ?? '';
  const onlyAvailable = params.get('disponivel') === '1';
  const sortParam = params.get('ordem');
  const sort: SortOption = isSort(sortParam) ? sortParam : 'relevance';
  const urlQuery = params.get('q') ?? '';

  const [search, setSearch] = useState(urlQuery);
  const debounced = useDebounce(search, 250);
  const [visible, setVisible] = useState(PAGE_SIZE);

  const category = categories.find((c) => c.slug === categorySlug);
  usePageTitle(category ? category.name : 'Produtos');

  // Sincroniza a busca digitada com a URL (permite compartilhar o link filtrado)
  useEffect(() => setSearch(urlQuery), [urlQuery]);
  useEffect(() => {
    if (debounced === urlQuery) return;
    update({ q: debounced || null });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [debounced]);

  function update(patch: Record<string, string | null>) {
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev);
        Object.entries(patch).forEach(([k, v]) => (v ? next.set(k, v) : next.delete(k)));
        return next;
      },
      { replace: true },
    );
  }

  const results = useMemo(
    () => queryProducts(products, categories, { query: debounced, categoryId: category?.id ?? '', onlyAvailable, sort }),
    [products, categories, debounced, category, onlyAvailable, sort],
  );

  useEffect(() => setVisible(PAGE_SIZE), [debounced, categorySlug, onlyAvailable, sort]);

  const hasFilters = !!(debounced || category || onlyAvailable);
  const clearAll = () => {
    setSearch('');
    setParams({}, { replace: true });
  };

  const shown = results.slice(0, visible);

  return (
    <div className="container-page pt-8 sm:pt-12">
      <header className="animate-fade-up">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">Catálogo</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">{category?.name ?? 'Todos os produtos'}</h1>
        {category?.description && <p className="mt-3 max-w-2xl text-stone-600">{category.description}</p>}
      </header>

      {/* Categorias */}
      <div className="scrollbar-none -mx-4 mt-8 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0" role="tablist" aria-label="Categorias">
        <Chip active={!category} onClick={() => update({ categoria: null })}>
          Todos
        </Chip>
        {categories.map((c) => (
          <Chip key={c.id} active={category?.id === c.id} onClick={() => update({ categoria: c.slug })}>
            {c.name}
          </Chip>
        ))}
      </div>

      {/* Barra de ferramentas */}
      <div className="mt-6 flex flex-col gap-3 rounded-2xl border border-stone-200 bg-white p-3 sm:p-4 lg:flex-row lg:items-center">
        <div className="relative flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Buscar por nome, descrição ou código"
            aria-label="Buscar produtos"
            className="h-11 w-full rounded-xl border border-stone-200 bg-stone-50 pr-10 pl-10 text-sm outline-none transition focus:border-stone-900 focus:bg-white"
          />
          {search && (
            <button
              onClick={() => setSearch('')}
              className="absolute top-1/2 right-2 -translate-y-1/2 rounded-full p-1.5 text-stone-400 hover:bg-stone-100 hover:text-stone-700"
              aria-label="Limpar busca"
            >
              <X className="size-4" />
            </button>
          )}
        </div>
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="rounded-xl border border-stone-200 px-4 py-2.5 sm:min-w-56">
            <Switch
              checked={onlyAvailable}
              onChange={(v) => update({ disponivel: v ? '1' : null })}
              label="Somente disponíveis"
            />
          </div>
          <Select
            aria-label="Ordenar por"
            value={sort}
            onChange={(e) => update({ ordem: e.target.value === 'relevance' ? null : e.target.value })}
            wrapperClassName="sm:w-52"
          >
            {sortOptions.map((o) => (
              <option key={o.value} value={o.value}>
                Ordenar: {o.label}
              </option>
            ))}
          </Select>
        </div>
      </div>

      <div className="mt-6 mb-8 flex items-center justify-between text-sm text-stone-500">
        <p aria-live="polite">{pluralize(results.length, 'produto encontrado', 'produtos encontrados')}</p>
        {hasFilters && (
          <button onClick={clearAll} className="font-medium text-stone-900 underline-offset-4 hover:underline">
            Limpar filtros
          </button>
        )}
      </div>

      {shown.length ? (
        <>
          <ProductGrid products={shown} />
          {visible < results.length && (
            <div className="mt-14 flex flex-col items-center gap-4">
              <p className="text-sm text-stone-500">
                Exibindo {shown.length} de {results.length}
              </p>
              <div className="h-1 w-48 overflow-hidden rounded-full bg-stone-200">
                <div className="h-full bg-stone-900 transition-all" style={{ width: `${(shown.length / results.length) * 100}%` }} />
              </div>
              <Button variant="outline" onClick={() => setVisible((v) => v + PAGE_SIZE)}>
                Carregar mais produtos
              </Button>
            </div>
          )}
        </>
      ) : (
        <EmptyState
          icon={<PackageSearch />}
          title={products.length ? 'Nenhum produto encontrado' : 'Catálogo vazio'}
          description={
            products.length
              ? 'Tente outro termo de busca ou remova alguns filtros.'
              : 'Ainda não há produtos cadastrados neste catálogo.'
          }
          action={hasFilters ? <Button variant="secondary" onClick={clearAll}>Limpar filtros</Button> : undefined}
        />
      )}
    </div>
  );
}

function Chip({ active, onClick, children }: { active: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      role="tab"
      aria-selected={active}
      onClick={onClick}
      className={cn(
        'h-10 shrink-0 rounded-full px-5 text-sm font-medium transition',
        active ? 'bg-stone-900 text-white' : 'bg-white text-stone-600 ring-1 ring-stone-200 ring-inset hover:text-stone-900 hover:ring-stone-400',
      )}
    >
      {children}
    </button>
  );
}
