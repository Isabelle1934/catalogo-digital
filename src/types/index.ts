/** Modelos de dados do catálogo. Todos são serializáveis em JSON. */

export interface Category {
  id: string;
  name: string;
  slug: string;
  description: string;
  image: string;
  createdAt: string;
}

export interface ProductVariation {
  /** Ex.: "Tamanho", "Cor", "Voltagem" */
  name: string;
  options: string[];
}

export interface ProductSpec {
  label: string;
  value: string;
}

export interface Product {
  id: string;
  name: string;
  slug: string;
  shortDescription: string;
  description: string;
  /** null = "sob consulta" */
  price: number | null;
  /** Preço "de", exibido riscado quando maior que o preço atual */
  compareAtPrice: number | null;
  categoryId: string;
  images: string[];
  available: boolean;
  featured: boolean;
  isNew: boolean;
  sku: string;
  variations: ProductVariation[];
  specs: ProductSpec[];
  createdAt: string;
  updatedAt: string;
}

export interface StoreColors {
  primary: string;
  accent: string;
}

export interface StoreBanner {
  eyebrow: string;
  title: string;
  subtitle: string;
  image: string;
  ctaLabel: string;
}

export interface StoreSettings {
  name: string;
  tagline: string;
  logo: string;
  banner: StoreBanner;
  about: string;
  whatsapp: string;
  phone: string;
  email: string;
  address: string;
  openingHours: string;
  instagram: string;
  facebook: string;
  colors: StoreColors;
  showPrices: boolean;
}

export interface CatalogData {
  schemaVersion: number;
  exportedAt?: string;
  settings: StoreSettings;
  categories: Category[];
  products: Product[];
}

export interface CartItem {
  /** Chave única: produto + variações escolhidas */
  key: string;
  productId: string;
  quantity: number;
  selectedOptions: Record<string, string>;
}

export interface Customer {
  name: string;
  phone: string;
  notes: string;
}

export type SortOption = 'relevance' | 'price-asc' | 'price-desc' | 'newest' | 'name';

export type ToastType = 'success' | 'error' | 'info';

export interface Toast {
  id: string;
  type: ToastType;
  title: string;
  description?: string;
}
