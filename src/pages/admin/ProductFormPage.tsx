import { useMemo, useState, type FormEvent } from 'react';
import { Link, useNavigate, useParams } from 'react-router-dom';
import { ArrowLeft, PackageX, Plus, Trash2 } from 'lucide-react';
import type { Product, ProductSpec, ProductVariation } from '../../types';
import { useStore, type ProductInput } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { usePageTitle, useUnsavedChanges } from '../../hooks';
import { AdminPageHeader, Card } from '../../components/admin/AdminUI';
import { ImageListInput } from '../../components/admin/ImageInput';
import { Button, ButtonLink } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/Misc';
import { Input, Select, Switch, Textarea } from '../../components/ui/Form';
import { parsePrice, priceToInput } from '../../utils/format';

interface FormState {
  name: string;
  sku: string;
  categoryId: string;
  shortDescription: string;
  description: string;
  price: string;
  compareAtPrice: string;
  images: string[];
  available: boolean;
  featured: boolean;
  isNew: boolean;
  variations: { name: string; options: string }[];
  specs: ProductSpec[];
}

type Errors = Partial<Record<'name' | 'categoryId' | 'price' | 'compareAtPrice' | 'images' | 'variations' | 'shortDescription', string>>;

function toForm(p?: Product): FormState {
  return {
    name: p?.name ?? '',
    sku: p?.sku ?? '',
    categoryId: p?.categoryId ?? '',
    shortDescription: p?.shortDescription ?? '',
    description: p?.description ?? '',
    price: priceToInput(p?.price ?? null),
    compareAtPrice: priceToInput(p?.compareAtPrice ?? null),
    images: p?.images ?? [],
    available: p?.available ?? true,
    featured: p?.featured ?? false,
    isNew: p?.isNew ?? true,
    variations: p?.variations.map((v) => ({ name: v.name, options: v.options.join(', ') })) ?? [],
    specs: p?.specs ?? [],
  };
}

function validate(f: FormState): Errors {
  const e: Errors = {};
  if (f.name.trim().length < 2) e.name = 'Informe o nome do produto (mínimo 2 caracteres).';
  else if (f.name.length > 120) e.name = 'Máximo de 120 caracteres.';
  if (f.shortDescription.length > 180) e.shortDescription = 'Máximo de 180 caracteres.';
  if (f.price.trim() && parsePrice(f.price) === null) e.price = 'Preço inválido. Ex.: 199,90';
  if (f.compareAtPrice.trim()) {
    const cmp = parsePrice(f.compareAtPrice);
    const price = parsePrice(f.price);
    if (cmp === null) e.compareAtPrice = 'Valor inválido.';
    else if (price === null) e.compareAtPrice = 'Defina o preço atual para usar o preço "de".';
    else if (cmp <= price) e.compareAtPrice = 'Deve ser maior que o preço atual.';
  }
  if (!f.images.length) e.images = 'Adicione pelo menos uma imagem.';
  if (f.variations.some((v) => !v.name.trim() || !v.options.split(',').some((o) => o.trim())))
    e.variations = 'Cada variação precisa de um nome e ao menos uma opção.';
  return e;
}

function toInput(f: FormState): ProductInput {
  return {
    name: f.name.trim(),
    sku: f.sku.trim(),
    categoryId: f.categoryId,
    shortDescription: f.shortDescription.trim(),
    description: f.description.trim(),
    price: parsePrice(f.price),
    compareAtPrice: parsePrice(f.compareAtPrice),
    images: f.images,
    available: f.available,
    featured: f.featured,
    isNew: f.isNew,
    variations: f.variations
      .map<ProductVariation>((v) => ({
        name: v.name.trim(),
        options: [...new Set(v.options.split(',').map((o) => o.trim()).filter(Boolean))],
      }))
      .filter((v) => v.name && v.options.length),
    specs: f.specs.map((s) => ({ label: s.label.trim(), value: s.value.trim() })).filter((s) => s.label && s.value),
  };
}

export function ProductFormPage() {
  const { id } = useParams();
  const { products } = useStore();
  const product = id ? products.find((p) => p.id === id) : undefined;

  if (id && !product) {
    return (
      <EmptyState
        icon={<PackageX />}
        title="Produto não encontrado"
        description="Ele pode ter sido excluído."
        action={<ButtonLink to="/admin/produtos">Voltar para produtos</ButtonLink>}
      />
    );
  }
  return <ProductForm key={id ?? 'new'} product={product} />;
}

function ProductForm({ product }: { product?: Product }) {
  const isEdit = !!product;
  usePageTitle(isEdit ? `Editar ${product.name}` : 'Novo produto');
  const { categories, addProduct, updateProduct, deleteProduct } = useStore();
  const toast = useToast();
  const confirm = useConfirm();
  const navigate = useNavigate();

  const initial = useMemo(() => toForm(product), [product]);
  const [form, setForm] = useState<FormState>(initial);
  const [errors, setErrors] = useState<Errors>({});
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(initial);
  useUnsavedChanges(dirty && !saving);

  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => {
    setForm((f) => ({ ...f, [key]: value }));
    if (key in errors) setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs = validate(form);
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Corrija os campos destacados');
      document.querySelector('[aria-invalid="true"]')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      return;
    }
    setSaving(true);
    try {
      if (isEdit) {
        updateProduct(product.id, toInput(form));
        toast.success('Produto atualizado');
      } else {
        addProduct(toInput(form));
        toast.success('Produto cadastrado');
      }
      navigate('/admin/produtos');
    } catch (err) {
      setSaving(false);
      toast.error('Não foi possível salvar', err instanceof Error ? err.message : undefined);
    }
  };

  const handleDelete = async () => {
    if (!product) return;
    const ok = await confirm({
      title: 'Excluir produto?',
      description: `"${product.name}" será removido permanentemente. Esta ação não pode ser desfeita.`,
      confirmLabel: 'Excluir',
    });
    if (!ok) return;
    setSaving(true);
    deleteProduct(product.id);
    toast.success('Produto excluído');
    navigate('/admin/produtos');
  };

  const handleCancel = async () => {
    if (dirty && !(await confirm({ title: 'Descartar alterações?', description: 'As alterações não salvas serão perdidas.', confirmLabel: 'Descartar' })))
      return;
    navigate('/admin/produtos');
  };

  return (
    <form onSubmit={submit} noValidate>
      <Link to="/admin/produtos" className="mb-4 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900">
        <ArrowLeft className="size-4" /> Produtos
      </Link>
      <AdminPageHeader
        title={isEdit ? 'Editar produto' : 'Novo produto'}
        description={isEdit ? product.name : 'Preencha as informações exibidas no catálogo.'}
        actions={
          isEdit && (
            <Button variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" onClick={handleDelete} icon={<Trash2 className="size-4" />}>
              Excluir
            </Button>
          )
        }
      />

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-[1fr_320px] lg:items-start">
        <div className="space-y-6">
          <Card title="Informações básicas">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                wrapperClassName="sm:col-span-2"
                label="Nome do produto"
                required
                value={form.name}
                error={errors.name}
                maxLength={120}
                onChange={(e) => set('name', e.target.value)}
                placeholder="Ex.: Camiseta Essencial Algodão"
              />
              <Select label="Categoria" value={form.categoryId} onChange={(e) => set('categoryId', e.target.value)} hint={!categories.length ? 'Crie categorias no menu Categorias.' : undefined}>
                <option value="">Sem categoria</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </Select>
              <Input label="Código / SKU" value={form.sku} maxLength={40} onChange={(e) => set('sku', e.target.value)} placeholder="Opcional" />
              <div className="sm:col-span-2">
                <Input
                  label="Descrição curta"
                  value={form.shortDescription}
                  error={errors.shortDescription}
                  onChange={(e) => set('shortDescription', e.target.value)}
                  placeholder="Resumo exibido nos cards do catálogo"
                  hint={`${form.shortDescription.length}/180`}
                />
              </div>
              <div className="sm:col-span-2">
                <Textarea
                  label="Descrição completa"
                  rows={6}
                  value={form.description}
                  onChange={(e) => set('description', e.target.value)}
                  placeholder="Detalhes, materiais, diferenciais, cuidados..."
                />
              </div>
            </div>
          </Card>

          <Card title="Imagens" description="A primeira imagem é a capa. Use as setas para reordenar.">
            <ImageListInput value={form.images} onChange={(v) => set('images', v)} error={errors.images} />
          </Card>

          <Card
            title="Variações"
            description="Ex.: Tamanho (P, M, G) ou Cor (Preto, Branco). O cliente escolhe antes de adicionar à lista."
            actions={
              <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => set('variations', [...form.variations, { name: '', options: '' }])}>
                Adicionar
              </Button>
            }
          >
            {form.variations.length ? (
              <div className="space-y-3">
                {form.variations.map((v, i) => (
                  <div key={i} className="grid gap-3 rounded-xl bg-stone-50 p-3 sm:grid-cols-[180px_1fr_auto] sm:items-start">
                    <Input
                      aria-label="Nome da variação"
                      placeholder="Nome (ex.: Tamanho)"
                      value={v.name}
                      onChange={(e) => set('variations', form.variations.map((x, j) => (j === i ? { ...x, name: e.target.value } : x)))}
                    />
                    <Input
                      aria-label="Opções separadas por vírgula"
                      placeholder="Opções separadas por vírgula: P, M, G"
                      value={v.options}
                      onChange={(e) => set('variations', form.variations.map((x, j) => (j === i ? { ...x, options: e.target.value } : x)))}
                    />
                    <Button variant="ghost" size="icon" aria-label="Remover variação" onClick={() => set('variations', form.variations.filter((_, j) => j !== i))}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
                {errors.variations && <p className="text-xs font-medium text-red-600">{errors.variations}</p>}
              </div>
            ) : (
              <p className="text-sm text-stone-500">Nenhuma variação. O produto será adicionado diretamente à lista.</p>
            )}
          </Card>

          <Card
            title="Informações adicionais"
            description="Ficha técnica exibida na página do produto."
            actions={
              <Button size="sm" variant="secondary" icon={<Plus className="size-4" />} onClick={() => set('specs', [...form.specs, { label: '', value: '' }])}>
                Adicionar
              </Button>
            }
          >
            {form.specs.length ? (
              <div className="space-y-3">
                {form.specs.map((s, i) => (
                  <div key={i} className="grid grid-cols-[1fr_auto] gap-3 sm:grid-cols-[180px_1fr_auto]">
                    <Input
                      aria-label="Característica"
                      placeholder="Ex.: Material"
                      value={s.label}
                      wrapperClassName="col-span-1"
                      onChange={(e) => set('specs', form.specs.map((x, j) => (j === i ? { ...x, label: e.target.value } : x)))}
                    />
                    <Input
                      aria-label="Valor"
                      placeholder="Ex.: 100% algodão"
                      value={s.value}
                      wrapperClassName="col-span-1 row-start-2 sm:row-start-auto"
                      onChange={(e) => set('specs', form.specs.map((x, j) => (j === i ? { ...x, value: e.target.value } : x)))}
                    />
                    <Button variant="ghost" size="icon" aria-label="Remover característica" onClick={() => set('specs', form.specs.filter((_, j) => j !== i))}>
                      <Trash2 className="size-4" />
                    </Button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-sm text-stone-500">Nenhuma informação adicional.</p>
            )}
          </Card>
        </div>

        <div className="space-y-6 lg:sticky lg:top-6">
          <Card title="Preço">
            <div className="space-y-4">
              <Input
                label="Preço (R$)"
                inputMode="decimal"
                leading={<span className="text-xs font-semibold">R$</span>}
                value={form.price}
                error={errors.price}
                onChange={(e) => set('price', e.target.value)}
                placeholder="0,00"
                hint="Deixe vazio para exibir “Sob consulta”."
              />
              <Input
                label="Preço “de” (opcional)"
                inputMode="decimal"
                leading={<span className="text-xs font-semibold">R$</span>}
                value={form.compareAtPrice}
                error={errors.compareAtPrice}
                onChange={(e) => set('compareAtPrice', e.target.value)}
                placeholder="0,00"
                hint="Exibido riscado, indicando desconto."
              />
            </div>
          </Card>

          <Card title="Visibilidade">
            <div className="space-y-5">
              <Switch checked={form.available} onChange={(v) => set('available', v)} label="Disponível" description="Produtos indisponíveis não podem ser adicionados à lista." />
              <Switch checked={form.featured} onChange={(v) => set('featured', v)} label="Destaque na página inicial" />
              <Switch checked={form.isNew} onChange={(v) => set('isNew', v)} label="Novidade" description="Exibe o selo “Novo” e aparece em Novidades." />
            </div>
          </Card>

          <div className="flex flex-col gap-2">
            <Button type="submit" size="lg" loading={saving}>
              {isEdit ? 'Salvar alterações' : 'Cadastrar produto'}
            </Button>
            <Button variant="secondary" onClick={handleCancel}>
              Cancelar
            </Button>
          </div>
        </div>
      </div>
    </form>
  );
}
