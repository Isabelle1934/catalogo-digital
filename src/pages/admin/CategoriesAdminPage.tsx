import { useMemo, useState, type FormEvent } from 'react';
import { FolderTree, Pencil, Plus, Trash2 } from 'lucide-react';
import type { Category } from '../../types';
import { useStore } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { useConfirm } from '../../contexts/ConfirmContext';
import { usePageTitle } from '../../hooks';
import { AdminPageHeader } from '../../components/admin/AdminUI';
import { ImageInput } from '../../components/admin/ImageInput';
import { Button } from '../../components/ui/Button';
import { EmptyState } from '../../components/ui/Misc';
import { Input, Textarea } from '../../components/ui/Form';
import { Modal } from '../../components/ui/Modal';
import { SafeImage } from '../../components/ui/SafeImage';
import { pluralize } from '../../utils/format';
import { normalizeSearch } from '../../utils/string';

export function CategoriesAdminPage() {
  usePageTitle('Categorias');
  const { categories, products, deleteCategory } = useStore();
  const toast = useToast();
  const confirm = useConfirm();
  const [editing, setEditing] = useState<Category | 'new' | null>(null);

  const counts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1));
    return m;
  }, [products]);

  const handleDelete = async (c: Category) => {
    const n = counts.get(c.id) ?? 0;
    const ok = await confirm({
      title: `Excluir a categoria "${c.name}"?`,
      description: n
        ? `${pluralize(n, 'produto ficará', 'produtos ficarão')} sem categoria. Os produtos não serão excluídos.`
        : 'Esta ação não pode ser desfeita.',
      confirmLabel: 'Excluir categoria',
    });
    if (!ok) return;
    try {
      deleteCategory(c.id);
      toast.success('Categoria excluída');
    } catch (err) {
      toast.error('Não foi possível excluir', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <>
      <AdminPageHeader
        title="Categorias"
        description="Organize os produtos do catálogo em seções."
        actions={
          <Button icon={<Plus className="size-4" />} onClick={() => setEditing('new')}>
            Nova categoria
          </Button>
        }
      />

      {categories.length ? (
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
          {categories.map((c) => (
            <div key={c.id} className="flex gap-4 rounded-2xl border border-stone-200 bg-white p-4">
              <SafeImage src={c.image} alt="" wrapperClassName="size-20 shrink-0 rounded-xl" />
              <div className="flex min-w-0 flex-1 flex-col">
                <p className="truncate font-medium text-stone-900">{c.name}</p>
                <p className="text-xs text-stone-500">{pluralize(counts.get(c.id) ?? 0, 'produto', 'produtos')}</p>
                {c.description && <p className="mt-1 line-clamp-2 text-xs text-stone-500">{c.description}</p>}
                <div className="mt-auto flex gap-1 pt-2">
                  <Button size="sm" variant="ghost" icon={<Pencil className="size-3.5" />} onClick={() => setEditing(c)}>
                    Editar
                  </Button>
                  <Button size="sm" variant="ghost" className="text-red-600 hover:bg-red-50 hover:text-red-700" icon={<Trash2 className="size-3.5" />} onClick={() => handleDelete(c)}>
                    Excluir
                  </Button>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <EmptyState
          icon={<FolderTree />}
          title="Nenhuma categoria"
          description="Crie categorias para organizar e filtrar seus produtos."
          action={<Button onClick={() => setEditing('new')}>Criar categoria</Button>}
        />
      )}

      <Modal open={!!editing} onClose={() => setEditing(null)} title={editing === 'new' ? 'Nova categoria' : 'Editar categoria'}>
        {editing && <CategoryForm category={editing === 'new' ? undefined : editing} onDone={() => setEditing(null)} />}
      </Modal>
    </>
  );
}

function CategoryForm({ category, onDone }: { category?: Category; onDone: () => void }) {
  const { categories, addCategory, updateCategory } = useStore();
  const toast = useToast();
  const [name, setName] = useState(category?.name ?? '');
  const [description, setDescription] = useState(category?.description ?? '');
  const [image, setImage] = useState(category?.image ?? '');
  const [error, setError] = useState('');

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const n = name.trim();
    if (n.length < 2) return setError('Informe um nome com pelo menos 2 caracteres.');
    if (categories.some((c) => c.id !== category?.id && normalizeSearch(c.name) === normalizeSearch(n)))
      return setError('Já existe uma categoria com este nome.');
    try {
      const input = { name: n, description: description.trim(), image };
      if (category) updateCategory(category.id, input);
      else addCategory(input);
      toast.success(category ? 'Categoria atualizada' : 'Categoria criada');
      onDone();
    } catch (err) {
      toast.error('Não foi possível salvar', err instanceof Error ? err.message : undefined);
    }
  };

  return (
    <form onSubmit={submit} noValidate className="space-y-5 p-6">
      <Input label="Nome" required autoFocus value={name} maxLength={60} error={error || undefined} onChange={(e) => (setName(e.target.value), setError(''))} placeholder="Ex.: Calçados" />
      <Textarea label="Descrição" rows={2} value={description} maxLength={200} onChange={(e) => setDescription(e.target.value)} placeholder="Opcional — exibida na página da categoria" />
      <ImageInput label="Imagem de capa" value={image} onChange={setImage} aspect="aspect-[4/5]" maxSize={800} />
      <div className="flex flex-col-reverse gap-2 border-t border-stone-100 pt-5 sm:flex-row sm:justify-end">
        <Button variant="secondary" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">{category ? 'Salvar' : 'Criar categoria'}</Button>
      </div>
    </form>
  );
}
