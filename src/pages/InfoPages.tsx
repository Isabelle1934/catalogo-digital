import type { ComponentType } from 'react';
import { Clock, Compass, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { usePageTitle } from '../hooks';
import { ButtonLink, buttonClasses } from '../components/ui/Button';
import { EmptyState } from '../components/ui/Misc';
import { SafeImage } from '../components/ui/SafeImage';
import { InstagramIcon, WhatsAppIcon } from '../components/layout/BrandIcons';
import { buildWhatsAppLink, isValidWhatsApp } from '../utils/whatsapp';
import { formatPhone } from '../utils/format';
import { instagramHandle, instagramUrl } from '../utils/social';

export function AboutPage() {
  usePageTitle('Sobre');
  const { settings, products, categories } = useStore();
  return (
    <div className="container-page pt-8 sm:pt-12">
      <div className="grid gap-10 lg:grid-cols-2 lg:items-center lg:gap-16">
        <div className="animate-fade-up">
          <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">Sobre nós</p>
          <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">{settings.name}</h1>
          {settings.tagline && <p className="mt-3 text-lg text-stone-500">{settings.tagline}</p>}
          <p className="mt-6 leading-relaxed whitespace-pre-line text-stone-600">
            {settings.about || 'Em breve, mais informações sobre a nossa história.'}
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <ButtonLink to="/produtos">Conheça os produtos</ButtonLink>
            <ButtonLink to="/contato" variant="secondary">
              Fale conosco
            </ButtonLink>
          </div>
          <p className="mt-8 text-sm text-stone-500">
            {products.length} produtos em {categories.length} categorias.
          </p>
        </div>
        <SafeImage src={settings.banner.image} alt="" wrapperClassName="aspect-[4/3] rounded-3xl" />
      </div>
    </div>
  );
}

export function ContactPage() {
  usePageTitle('Contato');
  const { settings } = useStore();
  const hasWhats = isValidWhatsApp(settings.whatsapp);
  const items = [
    hasWhats && { icon: WhatsAppIcon, label: 'WhatsApp', value: formatPhone(settings.whatsapp), href: buildWhatsAppLink(settings.whatsapp, `Olá, ${settings.name}!`) },
    settings.phone && { icon: Phone, label: 'Telefone', value: settings.phone, href: `tel:${settings.phone.replace(/\D/g, '')}` },
    settings.email && { icon: Mail, label: 'E-mail', value: settings.email, href: `mailto:${settings.email}` },
    settings.instagram && { icon: InstagramIcon, label: 'Instagram', value: instagramHandle(settings.instagram), href: instagramUrl(settings.instagram) },
    settings.address && {
      icon: MapPin,
      label: 'Endereço',
      value: settings.address,
      href: `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(settings.address)}`,
    },
    settings.openingHours && { icon: Clock, label: 'Horário', value: settings.openingHours },
  ].filter(Boolean) as { icon: ComponentType<{ className?: string }>; label: string; value: string; href?: string }[];

  return (
    <div className="container-page pt-8 sm:pt-12">
      <div className="max-w-2xl animate-fade-up">
        <p className="text-xs font-semibold tracking-[0.18em] text-accent uppercase">Contato</p>
        <h1 className="mt-2 font-display text-4xl font-medium tracking-tight sm:text-5xl">Vamos conversar</h1>
        <p className="mt-4 text-stone-600">Estamos prontos para ajudar com dúvidas, orçamentos e pedidos especiais.</p>
      </div>
      <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map(({ icon: Icon, label, value, href }) => {
          const content = (
            <>
              <span className="flex size-11 items-center justify-center rounded-full bg-stone-100 text-stone-800">
                <Icon className="size-5" />
              </span>
              <span className="mt-4 block text-xs font-semibold tracking-wide text-stone-400 uppercase">{label}</span>
              <span className="mt-1 block font-medium break-words text-stone-900">{value}</span>
            </>
          );
          return href ? (
            <a
              key={label}
              href={href}
              target={href.startsWith('http') ? '_blank' : undefined}
              rel="noopener noreferrer"
              className="rounded-2xl border border-stone-200 bg-white p-6 transition hover:-translate-y-0.5 hover:border-stone-300 hover:shadow-md hover:shadow-stone-900/5"
            >
              {content}
            </a>
          ) : (
            <div key={label} className="rounded-2xl border border-stone-200 bg-white p-6">
              {content}
            </div>
          );
        })}
      </div>
      {hasWhats && (
        <a
          href={buildWhatsAppLink(settings.whatsapp, `Olá, ${settings.name}! Vim pelo catálogo e gostaria de atendimento.`)}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonClasses('whatsapp', 'lg', 'mt-10')}
        >
          <WhatsAppIcon className="size-5" />
          Iniciar conversa no WhatsApp
        </a>
      )}
    </div>
  );
}

export function NotFoundPage() {
  usePageTitle('Página não encontrada');
  return (
    <div className="container-page py-16">
      <EmptyState
        icon={<Compass />}
        title="Página não encontrada"
        description="O endereço acessado não existe ou foi alterado."
        action={<ButtonLink to="/">Voltar ao início</ButtonLink>}
      />
    </div>
  );
}
