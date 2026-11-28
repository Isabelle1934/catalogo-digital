import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { ChevronRight, FileText, HeartPlus, PackageX, ShieldCheck, Truck } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { usePageTitle } from '../hooks';
import { ProductGallery } from '../components/product/ProductGallery';
import { PriceTag } from '../components/product/PriceTag';
import { ProductGrid } from '../components/product/ProductCard';
import { VariationPicker, missingVariations } from '../components/product/VariationPicker';
import { useAddToList } from '../components/product/useAddToList';
import { Button, ButtonLink } from '../components/ui/Button';
import { Badge, EmptyState, SectionHeading } from '../components/ui/Misc';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { WhatsAppIcon } from '../components/layout/BrandIcons';
import { discountPercent, relatedProducts } from '../services/productQuery';
import { buildProductInterestMessage, buildWhatsAppLink, isValidWhatsApp } from '../utils/whatsapp';
import { useToast } from '../contexts/ToastContext';

export function ProductPage() {
  const { slug } = useParams();
  const { products, getCategory, settings } = useStore();
  const product = products.find((p) => p.slug === slug);
  usePageTitle(product?.name ?? 'Produto não encontrado');

  if (!product) {
    return (
      <div className="container-page py-16">
        <EmptyState
          icon={<PackageX />}
          title="Produto não encontrado"
          description="Este produto pode ter sido removido ou o link está incorreto."
          action={<ButtonLink to="/produtos">Ver todos os produtos</ButtonLink>}
        />
      </div>
    );
  }

  return <ProductDetail key={product.id} productId={product.id} getCategory={getCategory} showPrices={settings.showPrices} />;
}

function ProductDetail({
  productId,
  getCategory,
  showPrices,
}: {
  productId: string;
  getCategory: ReturnType<typeof useStore>['getCategory'];
  showPrices: boolean;
}) {
  const { products, settings } = useStore();
  const toast = useToast();
  const addToList = useAddToList();
  const product = products.find((p) => p.id === productId)!;
  const category = getCategory(product.categoryId);
  const related = useMemo(() => relatedProducts(products, product), [products, product]);
  const discount = discountPercent(product);

  const [options, setOptions] = useState<Record<string, string>>({});
  const [quantity, setQuantity] = useState(1);
  const [tried, setTried] = useState(false);
  const hasWhats = isValidWhatsApp(settings.whatsapp);

  const needsChoice = missingVariations(product.variations, options);

  const validate = () => {
    setTried(true);
    if (needsChoice) {
      toast.error('Escolha as opções', 'Selecione as variações do produto antes de continuar.');
      return false;
    }
    return true;
  };

  const handleAdd = () => validate() && addToList(product, options, quantity);

  const openWhatsApp = (quote: boolean) => {
    if (product.available && !validate()) return;
    const message = buildProductInterestMessage({
      storeName: settings.name,
      product,
      options,
      quantity,
      showPrices,
      url: window.location.href,
      quote,
    });
    window.open(buildWhatsAppLink(settings.whatsapp, message), '_blank', 'noopener,noreferrer');
  };

  return (
    <div className="container-page pt-6 pb-16 sm:pt-8 lg:pb-0">
      <nav aria-label="Navegação estrutural" className="mb-6 flex flex-wrap items-center gap-1.5 text-sm text-stone-500">
        <Link to="/" className="hover:text-stone-900">Início</Link>
        <ChevronRight className="size-3.5" />
        <Link to="/produtos" className="hover:text-stone-900">Produtos</Link>
        {category && (
          <>
            <ChevronRight className="size-3.5" />
            <Link to={`/produtos?categoria=${category.slug}`} className="hover:text-stone-900">{category.name}</Link>
          </>
        )}
        <ChevronRight className="size-3.5" />
        <span className="truncate text-stone-900">{product.name}</span>
      </nav>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-[1.15fr_1fr] lg:gap-16">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <ProductGallery images={product.images} alt={product.name} />
        </div>

        <div className="animate-fade-up">
          <div className="flex flex-wrap items-center gap-2">
            {category && <Badge>{category.name}</Badge>}
            {product.isNew && <Badge tone="info">Novidade</Badge>}
            {discount && <Badge tone="accent">-{discount}%</Badge>}
            {product.available ? <Badge tone="success">Disponível</Badge> : <Badge tone="danger">Indisponível</Badge>}
          </div>
          <h1 className="mt-4 font-display text-3xl leading-tight font-medium tracking-tight sm:text-4xl">{product.name}</h1>
          {product.sku && <p className="mt-2 text-xs tracking-wide text-stone-400 uppercase">Cód. {product.sku}</p>}
          <div className="mt-5">
            <PriceTag product={product} size="lg" />
            {showPrices && product.price !== null && (
              <p className="mt-1 text-xs text-stone-500">Valor de referência. Condições finais confirmadas no atendimento.</p>
            )}
          </div>
          {product.shortDescription && <p className="mt-6 text-base leading-relaxed text-stone-600">{product.shortDescription}</p>}

          {product.variations.length > 0 && (
            <div className="mt-8">
              <VariationPicker variations={product.variations} value={options} onChange={setOptions} showErrors={tried} />
            </div>
          )}

          <div className="mt-8 space-y-3">
            {product.available ? (
              <>
                <div className="flex gap-3">
                  <QuantityStepper value={quantity} onChange={setQuantity} />
                  <Button size="lg" className="h-11 flex-1" onClick={handleAdd} icon={<HeartPlus className="size-5" />}>
                    Adicionar à lista
                  </Button>
                </div>
                {hasWhats && (
                  <div className="grid gap-3 sm:grid-cols-2">
                    <Button variant="secondary" size="lg" className="h-11" onClick={() => openWhatsApp(true)} icon={<FileText className="size-4" />}>
                      Solicitar orçamento
                    </Button>
                    <Button variant="whatsapp" size="lg" className="h-11" onClick={() => openWhatsApp(false)} icon={<WhatsAppIcon className="size-5" />}>
                      Tenho interesse
                    </Button>
                  </div>
                )}
              </>
            ) : (
              <div className="rounded-2xl border border-stone-200 bg-white p-5">
                <p className="text-sm font-medium text-stone-900">Este produto está indisponível no momento.</p>
                <p className="mt-1 text-sm text-stone-500">Fale conosco para saber a previsão de reposição ou alternativas.</p>
                {hasWhats && (
                  <Button variant="whatsapp" className="mt-4 w-full" onClick={() => openWhatsApp(false)} icon={<WhatsAppIcon className="size-5" />}>
                    Avise-me pelo WhatsApp
                  </Button>
                )}
              </div>
            )}
          </div>

          <div className="mt-8 grid gap-3 rounded-2xl bg-stone-100/70 p-5 text-sm text-stone-600 sm:grid-cols-2">
            <p className="flex items-center gap-2.5"><ShieldCheck className="size-4 text-stone-900" /> Procedência garantida</p>
            <p className="flex items-center gap-2.5"><Truck className="size-4 text-stone-900" /> Entrega a combinar</p>
          </div>

          {product.description && (
            <section className="mt-10 border-t border-stone-200 pt-8">
              <h2 className="text-sm font-semibold tracking-wide text-stone-900 uppercase">Descrição</h2>
              <p className="mt-4 leading-relaxed whitespace-pre-line text-stone-600">{product.description}</p>
            </section>
          )}

          {product.specs.length > 0 && (
            <section className="mt-10 border-t border-stone-200 pt-8">
              <h2 className="text-sm font-semibold tracking-wide text-stone-900 uppercase">Informações adicionais</h2>
              <dl className="mt-4 divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
                {product.specs.map((s) => (
                  <div key={s.label} className="grid grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 px-5 py-3.5 text-sm">
                    <dt className="text-stone-500">{s.label}</dt>
                    <dd className="font-medium text-stone-900">{s.value}</dd>
                  </div>
                ))}
              </dl>
            </section>
          )}
        </div>
      </div>

      {related.length > 0 && (
        <section className="mt-24">
          <SectionHeading eyebrow="Você também pode gostar" title="Produtos relacionados" />
          <ProductGrid products={related} />
        </section>
      )}

      {/* Barra fixa no mobile */}
      {product.available && (
        <div className="fixed inset-x-0 bottom-0 z-30 border-t border-stone-200 bg-white/95 p-3 pr-20 backdrop-blur lg:hidden">
          <Button className="w-full" onClick={handleAdd} icon={<HeartPlus className="size-4" />}>
            Adicionar à lista
          </Button>
        </div>
      )}
    </div>
  );
}
