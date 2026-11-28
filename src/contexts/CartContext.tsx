import { createContext, useCallback, useContext, useEffect, useMemo, useState, type ReactNode } from 'react';
import type { CartItem, Customer, Product } from '../types';
import { readJSON, STORAGE_KEYS, writeJSON } from '../services/storage';
import { useStore } from './StoreContext';

export interface CartLine {
  item: CartItem;
  product: Product;
}

interface CartContextValue {
  lines: CartLine[];
  count: number;
  total: number;
  hasUnpriced: boolean;
  customer: Customer;
  setCustomer: (c: Customer) => void;
  addItem: (productId: string, options?: Record<string, string>, quantity?: number) => void;
  setQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clear: () => void;
}

const CartContext = createContext<CartContextValue | null>(null);

export const MAX_QUANTITY = 999;

function itemKey(productId: string, options: Record<string, string>): string {
  const opts = Object.keys(options)
    .sort()
    .map((k) => `${k}=${options[k]}`)
    .join('&');
  return opts ? `${productId}?${opts}` : productId;
}

const emptyCustomer: Customer = { name: '', phone: '', notes: '' };

function safeWrite(key: string, value: unknown) {
  try {
    writeJSON(key, value);
  } catch {
    /* a lista continua funcionando em memória */
  }
}

export function CartProvider({ children }: { children: ReactNode }) {
  const { products, ready } = useStore();
  const [items, setItems] = useState<CartItem[]>(() => readJSON<CartItem[]>(STORAGE_KEYS.cart) ?? []);
  const [customer, setCustomerState] = useState<Customer>(
    () => ({ ...emptyCustomer, ...readJSON<Customer>(STORAGE_KEYS.customer) }),
  );

  useEffect(() => safeWrite(STORAGE_KEYS.cart, items), [items]);

  // Remove itens cujo produto foi excluído do catálogo
  useEffect(() => {
    if (!ready) return;
    const ids = new Set(products.map((p) => p.id));
    setItems((prev) => (prev.every((i) => ids.has(i.productId)) ? prev : prev.filter((i) => ids.has(i.productId))));
  }, [products, ready]);

  const setCustomer = useCallback((c: Customer) => {
    setCustomerState(c);
    safeWrite(STORAGE_KEYS.customer, c);
  }, []);

  const addItem = useCallback((productId: string, options: Record<string, string> = {}, quantity = 1) => {
    const key = itemKey(productId, options);
    setItems((prev) => {
      const existing = prev.find((i) => i.key === key);
      if (existing) {
        return prev.map((i) => (i.key === key ? { ...i, quantity: Math.min(MAX_QUANTITY, i.quantity + quantity) } : i));
      }
      return [...prev, { key, productId, quantity: Math.min(MAX_QUANTITY, quantity), selectedOptions: options }];
    });
  }, []);

  const setQuantity = useCallback((key: string, quantity: number) => {
    const q = Math.max(1, Math.min(MAX_QUANTITY, Math.floor(quantity) || 1));
    setItems((prev) => prev.map((i) => (i.key === key ? { ...i, quantity: q } : i)));
  }, []);

  const removeItem = useCallback((key: string) => setItems((prev) => prev.filter((i) => i.key !== key)), []);
  const clear = useCallback(() => setItems([]), []);

  const value = useMemo<CartContextValue>(() => {
    const byId = new Map(products.map((p) => [p.id, p]));
    const lines = items
      .map((item) => ({ item, product: byId.get(item.productId) }))
      .filter((l): l is CartLine => !!l.product);
    const total = lines.reduce((sum, l) => sum + (l.product.price ?? 0) * l.item.quantity, 0);
    return {
      lines,
      count: lines.reduce((sum, l) => sum + l.item.quantity, 0),
      total,
      hasUnpriced: lines.some((l) => l.product.price === null),
      customer,
      setCustomer,
      addItem,
      setQuantity,
      removeItem,
      clear,
    };
  }, [items, products, customer, setCustomer, addItem, setQuantity, removeItem, clear]);

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) throw new Error('useCart deve ser usado dentro de <CartProvider>.');
  return ctx;
}
