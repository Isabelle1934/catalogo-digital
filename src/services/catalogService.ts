import type { CatalogData, Category, Product, StoreSettings } from '../types';
import { demoCatalog } from '../data/demoCatalog';
import { readJSON, STORAGE_KEYS, writeJSON } from './storage';
import { slugify } from '../utils/string';

export const SCHEMA_VERSION = 1;

/**
 * Metadados de origem dos dados:
 * - "demo": dados demonstrativos embutidos no código
 * - "published": carregado de /catalog.json (catálogo publicado com o site)
 * - "local": editado no painel deste navegador
 */
export interface CatalogMeta {
  source: 'demo' | 'published' | 'local';
  publishedStamp?: string;
  updatedAt: string;
}

export function cloneDemo(): CatalogData {
  return structuredClone(demoCatalog);
}

export function loadLocalCatalog(): { data: CatalogData; meta: CatalogMeta } | null {
  const data = readJSON<unknown>(STORAGE_KEYS.catalog);
  const meta = readJSON<CatalogMeta>(STORAGE_KEYS.meta);
  if (!data) return null;
  const parsed = parseCatalog(data);
  if (!parsed.ok) return null;
  return { data: parsed.data, meta: meta ?? { source: 'local', updatedAt: new Date().toISOString() } };
}

export function saveCatalog(data: CatalogData, meta: CatalogMeta): void {
  writeJSON(STORAGE_KEYS.catalog, data);
  writeJSON(STORAGE_KEYS.meta, meta);
}

/**
 * Busca um catálogo publicado junto com o site (public/catalog.json).
 * Permite que visitantes vejam o catálogo real, e não apenas os dados demonstrativos.
 */
export async function fetchPublishedCatalog(): Promise<CatalogData | null> {
  try {
    const res = await fetch(`${import.meta.env.BASE_URL}catalog.json`, { cache: 'no-cache' });
    if (!res.ok) return null;
    const type = res.headers.get('content-type') ?? '';
    if (!type.includes('json')) return null;
    const parsed = parseCatalog(await res.json());
    return parsed.ok ? parsed.data : null;
  } catch {
    return null;
  }
}

export function publishedStamp(data: CatalogData): string {
  return data.exportedAt ?? `${data.products.length}-${data.categories.length}`;
}

export function exportCatalog(data: CatalogData): string {
  const payload: CatalogData = { ...data, schemaVersion: SCHEMA_VERSION, exportedAt: new Date().toISOString() };
  return JSON.stringify(payload, null, 2);
}

/* ---------------------------- Validação de import --------------------------- */

type ParseResult = { ok: true; data: CatalogData } | { ok: false; error: string };

const isObj = (v: unknown): v is Record<string, unknown> => typeof v === 'object' && v !== null && !Array.isArray(v);
const str = (v: unknown, fallback = ''): string => (typeof v === 'string' ? v : fallback);
const num = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v >= 0 ? v : null);
const bool = (v: unknown, fallback: boolean): boolean => (typeof v === 'boolean' ? v : fallback);

function parseSettings(raw: unknown): StoreSettings {
  const base = demoCatalog.settings;
  if (!isObj(raw)) return structuredClone(base);
  const banner = isObj(raw.banner) ? raw.banner : {};
  const colors = isObj(raw.colors) ? raw.colors : {};
  return {
    name: str(raw.name, base.name),
    tagline: str(raw.tagline),
    logo: str(raw.logo),
    banner: {
      eyebrow: str(banner.eyebrow),
      title: str(banner.title, base.banner.title),
      subtitle: str(banner.subtitle),
      image: str(banner.image),
      ctaLabel: str(banner.ctaLabel, base.banner.ctaLabel),
    },
    about: str(raw.about),
    whatsapp: str(raw.whatsapp),
    phone: str(raw.phone),
    email: str(raw.email),
    address: str(raw.address),
    openingHours: str(raw.openingHours),
    instagram: str(raw.instagram),
    facebook: str(raw.facebook),
    colors: {
      primary: str(colors.primary, base.colors.primary),
      accent: str(colors.accent, base.colors.accent),
    },
    showPrices: bool(raw.showPrices, true),
  };
}

function parseCategory(raw: unknown): Category | null {
  if (!isObj(raw) || !str(raw.id) || !str(raw.name)) return null;
  return {
    id: str(raw.id),
    name: str(raw.name),
    slug: str(raw.slug) || slugify(str(raw.name)),
    description: str(raw.description),
    image: str(raw.image),
    createdAt: str(raw.createdAt, new Date().toISOString()),
  };
}

function parseProduct(raw: unknown): Product | null {
  if (!isObj(raw) || !str(raw.id) || !str(raw.name)) return null;
  const now = new Date().toISOString();
  return {
    id: str(raw.id),
    name: str(raw.name),
    slug: str(raw.slug) || slugify(str(raw.name)),
    shortDescription: str(raw.shortDescription),
    description: str(raw.description),
    price: num(raw.price),
    compareAtPrice: num(raw.compareAtPrice),
    categoryId: str(raw.categoryId),
    images: Array.isArray(raw.images) ? raw.images.filter((i): i is string => typeof i === 'string' && !!i) : [],
    available: bool(raw.available, true),
    featured: bool(raw.featured, false),
    isNew: bool(raw.isNew, false),
    sku: str(raw.sku),
    variations: Array.isArray(raw.variations)
      ? raw.variations
          .filter(isObj)
          .map((v) => ({
            name: str(v.name),
            options: Array.isArray(v.options) ? v.options.filter((o): o is string => typeof o === 'string') : [],
          }))
          .filter((v) => v.name && v.options.length)
      : [],
    specs: Array.isArray(raw.specs)
      ? raw.specs
          .filter(isObj)
          .map((s) => ({ label: str(s.label), value: str(s.value) }))
          .filter((s) => s.label)
      : [],
    createdAt: str(raw.createdAt, now),
    updatedAt: str(raw.updatedAt, now),
  };
}

export function parseCatalog(raw: unknown): ParseResult {
  if (!isObj(raw)) return { ok: false, error: 'O arquivo não contém um objeto JSON válido.' };
  if (!Array.isArray(raw.products) || !Array.isArray(raw.categories)) {
    return { ok: false, error: 'Estrutura inválida: são esperados os campos "products" e "categories".' };
  }
  const categories = raw.categories.map(parseCategory).filter((c): c is Category => c !== null);
  const products = raw.products.map(parseProduct).filter((p): p is Product => p !== null);
  return {
    ok: true,
    data: {
      schemaVersion: SCHEMA_VERSION,
      exportedAt: typeof raw.exportedAt === 'string' ? raw.exportedAt : undefined,
      settings: parseSettings(raw.settings),
      categories,
      products,
    },
  };
}
