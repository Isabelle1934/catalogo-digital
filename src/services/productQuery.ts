import type { Category, Product, SortOption } from '../types';
import { normalizeSearch } from '../utils/string';

export interface ProductFilters {
  query: string;
  categoryId: string;
  onlyAvailable: boolean;
  sort: SortOption;
}

/** Regras de busca, filtro e ordenação do catálogo (independentes da UI). */
export function queryProducts(products: Product[], categories: Category[], f: ProductFilters): Product[] {
  const terms = normalizeSearch(f.query).split(/\s+/).filter(Boolean);
  const catName = new Map(categories.map((c) => [c.id, c.name]));

  const scored = products
    .filter((p) => !f.categoryId || p.categoryId === f.categoryId)
    .filter((p) => !f.onlyAvailable || p.available)
    .map((p) => {
      if (!terms.length) return { p, score: 0 };
      const name = normalizeSearch(p.name);
      const haystack = normalizeSearch(`${p.name} ${p.shortDescription} ${p.sku} ${catName.get(p.categoryId) ?? ''}`);
      if (!terms.every((t) => haystack.includes(t))) return null;
      const score = terms.reduce((s, t) => s + (name.startsWith(t) ? 3 : name.includes(t) ? 2 : 1), 0);
      return { p, score };
    })
    .filter((x): x is { p: Product; score: number } => x !== null);

  const priceOf = (p: Product, dir: 1 | -1) => (p.price === null ? dir * Infinity : p.price);

  scored.sort((a, b) => {
    switch (f.sort) {
      case 'price-asc':
        return priceOf(a.p, 1) - priceOf(b.p, 1);
      case 'price-desc':
        return priceOf(b.p, -1) - priceOf(a.p, -1);
      case 'newest':
        return b.p.createdAt.localeCompare(a.p.createdAt);
      case 'name':
        return a.p.name.localeCompare(b.p.name, 'pt-BR');
      default:
        // relevância: pontuação da busca, depois disponíveis e destaques primeiro
        return (
          b.score - a.score ||
          Number(b.p.available) - Number(a.p.available) ||
          Number(b.p.featured) - Number(a.p.featured) ||
          b.p.createdAt.localeCompare(a.p.createdAt)
        );
    }
  });

  return scored.map((x) => x.p);
}

export function relatedProducts(products: Product[], product: Product, limit = 4): Product[] {
  const same = products.filter((p) => p.id !== product.id && p.categoryId === product.categoryId);
  const others = products.filter((p) => p.id !== product.id && p.categoryId !== product.categoryId && p.featured);
  return [...same.sort((a, b) => Number(b.available) - Number(a.available)), ...others].slice(0, limit);
}

export function discountPercent(p: Product): number | null {
  if (p.price === null || p.compareAtPrice === null || p.compareAtPrice <= p.price) return null;
  return Math.round((1 - p.price / p.compareAtPrice) * 100);
}
