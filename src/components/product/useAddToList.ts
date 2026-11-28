import { useCallback } from 'react';
import type { Product } from '../../types';
import { useCart } from '../../contexts/CartContext';
import { useToast } from '../../contexts/ToastContext';
import { optionsLabel } from '../../utils/whatsapp';

/** Adiciona à lista de interesse com feedback visual. */
export function useAddToList() {
  const { addItem } = useCart();
  const toast = useToast();
  return useCallback(
    (product: Product, options: Record<string, string>, quantity: number) => {
      if (!product.available) {
        toast.error('Produto indisponível', 'Fale conosco pelo WhatsApp para saber quando volta ao estoque.');
        return false;
      }
      addItem(product.id, options, quantity);
      const opts = optionsLabel(options);
      toast.success('Adicionado à sua lista', `${quantity}x ${product.name}${opts ? ` (${opts})` : ''}`);
      return true;
    },
    [addItem, toast],
  );
}
