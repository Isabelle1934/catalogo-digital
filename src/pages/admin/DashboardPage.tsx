import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, CloudDownload, FolderTree, Package, Plus, Star, XCircle } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { usePageTitle } from '../../hooks';
import { AdminPageHeader, Card, StatCard } from '../../components/admin/AdminUI';
import { Button, ButtonLink } from '../../components/ui/Button';
import { Badge } from '../../components/ui/Misc';
import { SafeImage } from '../../components/ui/SafeImage';
import { STORAGE_LIMIT_BYTES, storageUsageBytes } from '../../services/storage';
import { formatDate, formatPrice } from '../../utils/format';

export function DashboardPage() {
  usePageTitle('Dashboard');
  const { products, categories, settings, meta, pendingPublished, loadPublished } = useStore();
  const toast = useToast();

  const stats = useMemo(() => {
    const available = products.filter((p) => p.available).length;
    return {
      total: products.length,
      available,
      unavailable: products.length - available,
      featured: products.filter((p) => p.featured).length,
    };
  }, [products]);

  const recent = useMemo(() => [...products].sort((a, b) => b.updatedAt.localeCompare(a.updatedAt)).slice(0, 5), [products]);
  const byCategory = useMemo(
    () =>
      categories
        .map((c) => ({ c, n: products.filter((p) => p.categoryId === c.id).length }))
        .sort((a, b) => b.n - a.n),
    [categories, products],
  );
  const maxN = Math.max(1, ...byCategory.map((x) => x.n));

  const usage = storageUsageBytes();
  const usagePct = Math.min(100, (usage / STORAGE_LIMIT_BYTES) * 100);

  const sourceLabel = { demo: 'Dados demonstrativos', published: 'Catálogo publicado', local: 'Editado neste navegador' }[meta.source];

  return (
    <>
      <AdminPageHeader
        title={`Olá! Bem-vindo(a) ao painel`}
        description={`Gerencie o catálogo da ${settings.name}.`}
        actions={
          <ButtonLink to="/admin/produtos/novo" icon={<Plus className="size-4" />}>
            Novo produto
          </ButtonLink>
        }
      />

      {pendingPublished && (
        <div className="mb-6 flex flex-col gap-3 rounded-2xl border border-sky-200 bg-sky-50 p-4 text-sm text-sky-900 sm:flex-row sm:items-center sm:justify-between">
          <p className="flex items-start gap-2">
            <CloudDownload className="mt-px size-4 shrink-0" />
            Existe uma versão publicada do catálogo (catalog.json) diferente das edições salvas neste navegador.
          </p>
          <Button
            size="sm"
            variant="secondary"
            onClick={() => {
              loadPublished();
              toast.success('Catálogo publicado carregado');
            }}
          >
            Carregar versão publicada
          </Button>
        </div>
      )}

      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <StatCard label="Produtos" value={stats.total} icon={<Package />} hint={`${stats.featured} em destaque`} />
        <StatCard label="Categorias" value={categories.length} icon={<FolderTree />} tone="accent" />
        <StatCard label="Disponíveis" value={stats.available} icon={<CheckCircle2 />} tone="success" />
        <StatCard label="Indisponíveis" value={stats.unavailable} icon={<XCircle />} tone="danger" />
      </div>

      <div className="mt-6 grid grid-cols-1 gap-6 lg:grid-cols-3">
        <Card
          title="Atualizados recentemente"
          className="lg:col-span-2"
          actions={
            <Link to="/admin/produtos" className="inline-flex items-center gap-1 text-sm font-medium text-stone-600 hover:text-stone-900">
              Ver todos <ArrowRight className="size-4" />
            </Link>
          }
        >
          {recent.length ? (
            <ul className="-my-3 divide-y divide-stone-100">
              {recent.map((p) => (
                <li key={p.id}>
                  <Link to={`/admin/produtos/${p.id}`} className="-mx-2 flex items-center gap-3 rounded-xl px-2 py-3 hover:bg-stone-50">
                    <SafeImage src={p.images[0]} alt="" wrapperClassName="size-11 shrink-0 rounded-lg" />
                    <div className="min-w-0 flex-1">
                      <p className="flex items-center gap-1.5 truncate text-sm font-medium text-stone-900">
                        {p.name}
                        {p.featured && <Star className="size-3.5 shrink-0 fill-amber-400 text-amber-400" />}
                      </p>
                      <p className="text-xs text-stone-500">Atualizado em {formatDate(p.updatedAt)}</p>
                    </div>
                    <span className="hidden text-sm text-stone-600 tabular-nums sm:block">{formatPrice(p.price)}</span>
                    <Badge tone={p.available ? 'success' : 'danger'}>{p.available ? 'Ativo' : 'Indisp.'}</Badge>
                  </Link>
                </li>
              ))}
            </ul>
          ) : (
            <p className="text-sm text-stone-500">Nenhum produto cadastrado.</p>
          )}
        </Card>

        <div className="space-y-6">
          <Card title="Produtos por categoria">
            {byCategory.length ? (
              <ul className="space-y-3">
                {byCategory.map(({ c, n }) => (
                  <li key={c.id}>
                    <div className="flex justify-between text-sm">
                      <span className="truncate text-stone-700">{c.name}</span>
                      <span className="font-medium text-stone-900 tabular-nums">{n}</span>
                    </div>
                    <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-stone-100">
                      <div className="h-full rounded-full bg-stone-900" style={{ width: `${(n / maxN) * 100}%` }} />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-sm text-stone-500">Nenhuma categoria cadastrada.</p>
            )}
          </Card>

          <Card title="Armazenamento">
            <div className="flex justify-between text-sm">
              <span className="text-stone-600">{(usage / 1024).toFixed(0)} KB usados</span>
              <span className="text-stone-400">~5 MB</span>
            </div>
            <div className="mt-2 h-2 overflow-hidden rounded-full bg-stone-100">
              <div
                className={`h-full rounded-full ${usagePct > 80 ? 'bg-red-500' : usagePct > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                style={{ width: `${Math.max(usagePct, 1)}%` }}
              />
            </div>
            <p className="mt-3 text-xs text-stone-500">
              Origem dos dados: <strong className="text-stone-700">{sourceLabel}</strong>
            </p>
          </Card>
        </div>
      </div>
    </>
  );
}
