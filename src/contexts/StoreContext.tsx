import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ReactNode } from 'react';
import type { CatalogData, Category, Product, StoreSettings } from '../types';
import {
  cloneDemo,
  fetchPublishedCatalog,
  loadLocalCatalog,
  publishedStamp,
  saveCatalog,
  type CatalogMeta,
} from '../services/catalogService';
import { applyTheme } from '../utils/color';
import { createId, uniqueSlug } from '../utils/string';

export type ProductInput = Omit<Product, 'id' | 'slug' | 'createdAt' | 'updatedAt'>;
export type CategoryInput = Pick<Category, 'name' | 'description' | 'image'>;

interface StoreContextValue {
  ready: boolean;
  data: CatalogData;
  meta: CatalogMeta;
  settings: StoreSettings;
  products: Product[];
  categories: Category[];
  /** Catálogo publicado (catalog.json) mais recente que os dados editados neste navegador */
  pendingPublished: CatalogData | null;
  getCategory: (id: string) => Category | undefined;
  addProduct: (input: ProductInput) => Product;
  updateProduct: (id: string, input: ProductInput) => Product;
  deleteProduct: (id: string) => void;
  toggleProductFlag: (id: string, flag: 'available' | 'featured') => void;
  addCategory: (input: CategoryInput) => Category;
  updateCategory: (id: string, input: CategoryInput) => Category;
  deleteCategory: (id: string) => void;
  updateSettings: (settings: StoreSettings) => void;
  replaceCatalog: (data: CatalogData) => void;
  resetDemo: () => void;
  loadPublished: () => void;
}

const StoreContext = createContext<StoreContextValue | null>(null);

const nowIso = () => new Date().toISOString();

export function StoreProvider({ children }: { children: ReactNode }) {
  // Com dados locais, a loja aparece imediatamente; a checagem do catalog.json ocorre em segundo plano.
  // Na primeira visita (sem dados locais), aguarda a checagem para não "piscar" os dados demonstrativos.
  const [initial] = useState(loadLocalCatalog);
  const [ready, setReady] = useState(!!initial);
  const [data, setData] = useState<CatalogData>(() => initial?.data ?? cloneDemo());
  const [meta, setMeta] = useState<CatalogMeta>(() => initial?.meta ?? { source: 'demo', updatedAt: nowIso() });
  const [pendingPublished, setPendingPublished] = useState<CatalogData | null>(null);
  const dataRef = useRef(data);
  dataRef.current = data;

  /* ----------------------------- Inicialização ----------------------------- */
  useEffect(() => {
    let cancelled = false;
    (async () => {
      const local = loadLocalCatalog();
      const published = await fetchPublishedCatalog();
      if (cancelled) return;

      let nextData: CatalogData;
      let nextMeta: CatalogMeta;

      if (published) {
        const stamp = publishedStamp(published);
        const localIsEdited = local?.meta.source === 'local';
        if (!local || (!localIsEdited && local.meta.publishedStamp !== stamp)) {
          nextData = published;
          nextMeta = { source: 'published', publishedStamp: stamp, updatedAt: nowIso() };
        } else {
          nextData = local.data;
          nextMeta = local.meta;
          if (localIsEdited && local.meta.publishedStamp !== stamp) setPendingPublished(published);
        }
      } else if (local) {
        nextData = local.data;
        nextMeta = local.meta;
      } else {
        nextData = cloneDemo();
        nextMeta = { source: 'demo', updatedAt: nowIso() };
      }

      try {
        saveCatalog(nextData, nextMeta);
      } catch {
        /* armazenamento indisponível (ex.: navegação privada): o app segue funcionando em memória */
      }
      setData(nextData);
      setMeta(nextMeta);
      setReady(true);
    })();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    applyTheme(data.settings.colors.primary, data.settings.colors.accent);
  }, [data.settings.colors.primary, data.settings.colors.accent]);

  /**
   * Persiste primeiro e só depois atualiza o estado.
   * Se o LocalStorage falhar (ex.: cota excedida), lança o erro e nada muda na tela.
   */
  const commit = useCallback((next: CatalogData, source: CatalogMeta['source'] = 'local', stamp?: string) => {
    const nextMeta: CatalogMeta = {
      source,
      publishedStamp: stamp ?? (source === 'local' ? meta.publishedStamp : undefined),
      updatedAt: nowIso(),
    };
    saveCatalog(next, nextMeta);
    dataRef.current = next;
    setData(next);
    setMeta(nextMeta);
  }, [meta.publishedStamp]);

  /* -------------------------------- Produtos ------------------------------- */
  const addProduct = useCallback(
    (input: ProductInput) => {
      const current = dataRef.current;
      const product: Product = {
        ...input,
        id: createId('p-'),
        slug: uniqueSlug(input.name, current.products.map((p) => p.slug)),
        createdAt: nowIso(),
        updatedAt: nowIso(),
      };
      commit({ ...current, products: [product, ...current.products] });
      return product;
    },
    [commit],
  );

  const updateProduct = useCallback(
    (id: string, input: ProductInput) => {
      const current = dataRef.current;
      const existing = current.products.find((p) => p.id === id);
      if (!existing) throw new Error('Produto não encontrado.');
      const slug =
        existing.name === input.name
          ? existing.slug
          : uniqueSlug(input.name, current.products.filter((p) => p.id !== id).map((p) => p.slug));
      const updated: Product = { ...existing, ...input, slug, updatedAt: nowIso() };
      commit({ ...current, products: current.products.map((p) => (p.id === id ? updated : p)) });
      return updated;
    },
    [commit],
  );

  const deleteProduct = useCallback(
    (id: string) => {
      const current = dataRef.current;
      commit({ ...current, products: current.products.filter((p) => p.id !== id) });
    },
    [commit],
  );

  const toggleProductFlag = useCallback(
    (id: string, flag: 'available' | 'featured') => {
      const current = dataRef.current;
      commit({
        ...current,
        products: current.products.map((p) => (p.id === id ? { ...p, [flag]: !p[flag], updatedAt: nowIso() } : p)),
      });
    },
    [commit],
  );

  /* ------------------------------- Categorias ------------------------------ */
  const addCategory = useCallback(
    (input: CategoryInput) => {
      const current = dataRef.current;
      const category: Category = {
        ...input,
        id: createId('c-'),
        slug: uniqueSlug(input.name, current.categories.map((c) => c.slug)),
        createdAt: nowIso(),
      };
      commit({ ...current, categories: [...current.categories, category] });
      return category;
    },
    [commit],
  );

  const updateCategory = useCallback(
    (id: string, input: CategoryInput) => {
      const current = dataRef.current;
      const existing = current.categories.find((c) => c.id === id);
      if (!existing) throw new Error('Categoria não encontrada.');
      const slug =
        existing.name === input.name
          ? existing.slug
          : uniqueSlug(input.name, current.categories.filter((c) => c.id !== id).map((c) => c.slug));
      const updated: Category = { ...existing, ...input, slug };
      commit({ ...current, categories: current.categories.map((c) => (c.id === id ? updated : c)) });
      return updated;
    },
    [commit],
  );

  /** Remove a categoria; os produtos vinculados ficam "Sem categoria". */
  const deleteCategory = useCallback(
    (id: string) => {
      const current = dataRef.current;
      commit({
        ...current,
        categories: current.categories.filter((c) => c.id !== id),
        products: current.products.map((p) => (p.categoryId === id ? { ...p, categoryId: '' } : p)),
      });
    },
    [commit],
  );

  /* ------------------------------ Configurações ---------------------------- */
  const updateSettings = useCallback(
    (settings: StoreSettings) => commit({ ...dataRef.current, settings }),
    [commit],
  );

  const replaceCatalog = useCallback((next: CatalogData) => commit(next, 'local'), [commit]);

  const resetDemo = useCallback(() => {
    commit(cloneDemo(), 'demo');
    setPendingPublished(null);
  }, [commit]);

  const loadPublished = useCallback(() => {
    if (!pendingPublished) return;
    commit(pendingPublished, 'published', publishedStamp(pendingPublished));
    setPendingPublished(null);
  }, [commit, pendingPublished]);

  const getCategory = useCallback((id: string) => data.categories.find((c) => c.id === id), [data.categories]);

  const value = useMemo<StoreContextValue>(
    () => ({
      ready,
      data,
      meta,
      settings: data.settings,
      products: data.products,
      categories: data.categories,
      pendingPublished,
      getCategory,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductFlag,
      addCategory,
      updateCategory,
      deleteCategory,
      updateSettings,
      replaceCatalog,
      resetDemo,
      loadPublished,
    }),
    [
      ready,
      data,
      meta,
      pendingPublished,
      getCategory,
      addProduct,
      updateProduct,
      deleteProduct,
      toggleProductFlag,
      addCategory,
      updateCategory,
      deleteCategory,
      updateSettings,
      replaceCatalog,
      resetDemo,
      loadPublished,
    ],
  );

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useStore(): StoreContextValue {
  const ctx = useContext(StoreContext);
  if (!ctx) throw new Error('useStore deve ser usado dentro de <StoreProvider>.');
  return ctx;
}
