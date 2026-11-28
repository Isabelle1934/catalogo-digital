import { useState, type FormEvent } from 'react';
import { Link } from 'react-router-dom';
import { Eye, Heart, Trash2 } from 'lucide-react';
import { useCart } from '../contexts/CartContext';
import { useStore } from '../contexts/StoreContext';
import { useToast } from '../contexts/ToastContext';
import { useConfirm } from '../contexts/ConfirmContext';
import { usePageTitle } from '../hooks';
import { Button, ButtonLink } from '../components/ui/Button';
import { EmptyState, Modal } from '../components/ui';
import { Input, Textarea } from '../components/ui/Form';
import { QuantityStepper } from '../components/ui/QuantityStepper';
import { SafeImage } from '../components/ui/SafeImage';
import { WhatsAppIcon } from '../components/layout/BrandIcons';
import { formatPrice, pluralize } from '../utils/format';
import { buildQuoteMessage, buildWhatsAppLink, isValidWhatsApp, optionsLabel } from '../utils/whatsapp';

interface Errors {
  name?: string;
  phone?: string;
}

export function InterestListPage() {
  usePageTitle('Minha lista de interesse');
  const { settings } = useStore();
  const { lines, count, total, hasUnpriced, customer, setCustomer, setQuantity, removeItem, clear } = useCart();
  const toast = useToast();
  const confirm = useConfirm();
  const [errors, setErrors] = useState<Errors>({});
  const [preview, setPreview] = useState<string | null>(null);

  const storeHasWhats = isValidWhatsApp(settings.whatsapp);

  const validate = (): boolean => {
    const next: Errors = {};
    if (customer.name.trim().length < 2) next.name = 'Informe seu nome.';
    const digits = customer.phone.replace(/\D/g, '');
    if (!digits) next.phone = 'Informe seu telefone para retorno.';
    else if (digits.length < 10 || digits.length > 13) next.phone = 'Telefone inválido. Use DDD + número.';
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const message = () => buildQuoteMessage({ storeName: settings.name, lines, customer, showPrices: settings.showPrices });

  const handleSubmit = (e: FormEvent) => {
    e.preventDefault();
    if (!storeHasWhats) {
      toast.error('WhatsApp da loja não configurado', 'O lojista precisa cadastrar o número no painel.');
      return;
    }
    if (!validate()) {
      toast.error('Verifique os campos', 'Preencha nome e telefone para enviar a solicitação.');
      return;
    }
    setPreview(message());
  };

  const send = () => {
    if (!preview) return;
    window.open(buildWhatsAppLink(settings.whatsapp, preview), '_blank', 'noopener,noreferrer');
    setPreview(null);
    toast.success('Abrindo o WhatsApp', 'Confira a mensagem e toque em enviar.');
  };

  const handleClear = async () => {
    const ok = await confirm({
      title: 'Limpar lista de interesse?',
      description: 'Todos os produtos serão removidos da sua lista.',
      confirmLabel: 'Limpar lista',
    });
    if (ok) {
      clear();
      toast.info('Lista esvaziada');
    }
  };

  if (!lines.length) {
    return (
      <div className="container-page py-12 sm:py-16">
        <h1 className="mb-8 font-display text-4xl font-medium tracking-tight">Minha lista</h1>
        <EmptyState
          icon={<Heart />}
          title="Sua lista está vazia"
          description="Navegue pelo catálogo e adicione os produtos que deseja orçar. Depois é só enviar tudo pelo WhatsApp."
          action={<ButtonLink to="/produtos">Explorar produtos</ButtonLink>}
        />
      </div>
    );
  }

  return (
    <div className="container-page pt-8 sm:pt-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">Orçamento</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight">Minha lista</h1>
          <p className="mt-2 text-stone-500">{pluralize(count, 'item selecionado', 'itens selecionados')}</p>
        </div>
        <Button variant="ghost" size="sm" onClick={handleClear} icon={<Trash2 className="size-4" />}>
          Limpar lista
        </Button>
      </div>

      <div className="mt-8 grid grid-cols-1 gap-8 lg:grid-cols-[1fr_400px] lg:items-start">
        <ul className="divide-y divide-stone-200 overflow-hidden rounded-2xl border border-stone-200 bg-white">
          {lines.map(({ item, product }) => {
            const opts = optionsLabel(item.selectedOptions);
            const href = `/produto/${product.slug}`;
            return (
              <li key={item.key} className="animate-fade-in flex gap-4 p-4 sm:gap-5 sm:p-5">
                <Link to={href} className="shrink-0">
                  <SafeImage src={product.images[0]} alt={product.name} wrapperClassName="size-24 rounded-xl sm:size-28" />
                </Link>
                <div className="flex min-w-0 flex-1 flex-col">
                  <div className="flex items-start justify-between gap-3">
                    <div className="min-w-0">
                      <Link to={href} className="line-clamp-2 font-medium text-stone-900 hover:underline">
                        {product.name}
                      </Link>
                      {opts && <p className="mt-1 text-sm text-stone-500">{opts}</p>}
                      {!product.available && <p className="mt-1 text-xs font-medium text-red-600">Indisponível no momento</p>}
                    </div>
                    <button
                      onClick={() => {
                        removeItem(item.key);
                        toast.info('Item removido', product.name);
                      }}
                      className="-mt-1 -mr-1 rounded-full p-2 text-stone-400 transition hover:bg-red-50 hover:text-red-600"
                      aria-label={`Remover ${product.name}`}
                    >
                      <Trash2 className="size-4" />
                    </button>
                  </div>
                  <div className="mt-auto flex flex-wrap items-end justify-between gap-3 pt-3">
                    <QuantityStepper size="sm" value={item.quantity} onChange={(q) => setQuantity(item.key, q)} />
                    <div className="text-right">
                      {settings.showPrices && product.price !== null ? (
                        <>
                          <p className="font-semibold text-stone-900 tabular-nums">{formatPrice(product.price * item.quantity)}</p>
                          {item.quantity > 1 && <p className="text-xs text-stone-500">{formatPrice(product.price)} cada</p>}
                        </>
                      ) : (
                        <p className="text-sm text-stone-500">Sob consulta</p>
                      )}
                    </div>
                  </div>
                </div>
              </li>
            );
          })}
        </ul>

        <form onSubmit={handleSubmit} noValidate className="space-y-5 rounded-2xl border border-stone-200 bg-white p-5 sm:p-6 lg:sticky lg:top-24">
          <div>
            <h2 className="text-lg font-semibold">Seus dados</h2>
            <p className="mt-1 text-sm text-stone-500">Usaremos para retornar seu orçamento.</p>
          </div>
          <Input
            label="Nome"
            required
            autoComplete="name"
            value={customer.name}
            error={errors.name}
            onChange={(e) => {
              setCustomer({ ...customer, name: e.target.value });
              if (errors.name) setErrors({ ...errors, name: undefined });
            }}
            placeholder="Seu nome completo"
            maxLength={80}
          />
          <Input
            label="Telefone / WhatsApp"
            required
            type="tel"
            inputMode="tel"
            autoComplete="tel"
            value={customer.phone}
            error={errors.phone}
            onChange={(e) => {
              setCustomer({ ...customer, phone: maskPhone(e.target.value) });
              if (errors.phone) setErrors({ ...errors, phone: undefined });
            }}
            placeholder="(11) 99999-9999"
          />
          <Textarea
            label="Observações"
            value={customer.notes}
            onChange={(e) => setCustomer({ ...customer, notes: e.target.value })}
            placeholder="Ex.: forma de entrega, prazo, dúvidas sobre os produtos..."
            maxLength={600}
            rows={3}
            hint={`${customer.notes.length}/600`}
          />

          {settings.showPrices && total > 0 && (
            <div className="flex items-baseline justify-between border-t border-stone-100 pt-5">
              <span className="text-sm text-stone-600">Total estimado</span>
              <span className="text-right">
                <span className="block text-2xl font-semibold tracking-tight tabular-nums">{formatPrice(total)}</span>
                {hasUnpriced && <span className="text-xs text-stone-500">+ itens sob consulta</span>}
              </span>
            </div>
          )}

          <Button type="submit" variant="whatsapp" size="lg" className="w-full" icon={<WhatsAppIcon className="size-5" />}>
            Enviar pelo WhatsApp
          </Button>
          <p className="text-center text-xs text-stone-400">
            Nenhum pagamento é feito aqui. A loja responderá com o orçamento final.
          </p>
        </form>
      </div>

      <Modal open={!!preview} onClose={() => setPreview(null)} title="Confira sua mensagem" size="md">
        <div className="p-6">
          <div className="flex items-center gap-2 text-sm text-stone-500">
            <Eye className="size-4" /> Prévia da mensagem que será enviada
          </div>
          <pre className="mt-3 max-h-[50vh] overflow-y-auto rounded-2xl bg-[#e7ffdb] p-4 font-sans text-sm leading-relaxed whitespace-pre-wrap text-stone-800">
            {preview}
          </pre>
          <div className="mt-6 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
            <Button variant="secondary" onClick={() => setPreview(null)}>
              Voltar e editar
            </Button>
            <Button variant="whatsapp" onClick={send} icon={<WhatsAppIcon className="size-5" />}>
              Abrir WhatsApp
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}

function maskPhone(value: string): string {
  const d = value.replace(/\D/g, '').slice(0, 11);
  if (d.length <= 2) return d.length ? `(${d}` : '';
  if (d.length <= 6) return `(${d.slice(0, 2)}) ${d.slice(2)}`;
  if (d.length <= 10) return `(${d.slice(0, 2)}) ${d.slice(2, 6)}-${d.slice(6)}`;
  return `(${d.slice(0, 2)}) ${d.slice(2, 7)}-${d.slice(7)}`;
}
