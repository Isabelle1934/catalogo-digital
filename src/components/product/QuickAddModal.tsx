import { useState } from 'react';
import { HeartPlus } from 'lucide-react';
import type { Product } from '../../types';
import { Modal } from '../ui/Modal';
import { Button } from '../ui/Button';
import { SafeImage } from '../ui/SafeImage';
import { QuantityStepper } from '../ui/QuantityStepper';
import { PriceTag } from './PriceTag';
import { VariationPicker, missingVariations } from './VariationPicker';
import { useAddToList } from './useAddToList';

/** Seleção rápida de variações ao adicionar um produto direto do card. */
export function QuickAddModal({ product, onClose }: { product: Product; onClose: () => void }) {
  const addToList = useAddToList();
  const [options, setOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [tried, setTried] = useState(false);

  const submit = () => {
    setTried(true);
    if (missingVariations(product.variations, options)) return;
    if (addToList(product, options, quantity)) onClose();
  };

  return (
    <Modal open onClose={onClose} title="Adicionar à lista" size="sm">
      <div className="p-6">
        <div className="flex gap-4">
          <SafeImage src={product.images[0]} alt={product.name} wrapperClassName="size-20 shrink-0 rounded-xl" />
          <div className="min-w-0">
            <p className="font-medium text-stone-900">{product.name}</p>
            <div className="mt-1">
              <PriceTag product={product} />
            </div>
          </div>
        </div>
        <div className="mt-6">
          <VariationPicker variations={product.variations} value={options} onChange={setOptions} showErrors={tried} />
        </div>
        <div className="mt-6 flex items-center gap-3">
          <QuantityStepper value={quantity} onChange={setQuantity} />
          <Button className="flex-1" onClick={submit} icon={<HeartPlus className="size-4" />}>
            Adicionar
          </Button>
        </div>
      </div>
    </Modal>
  );
}
