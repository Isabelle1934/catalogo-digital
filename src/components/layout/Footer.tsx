import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { useStore } from '../../contexts/StoreContext';
import { StoreLogo } from './StoreLogo';
import { FacebookIcon, InstagramIcon, WhatsAppIcon } from './BrandIcons';
import { buildWhatsAppLink, isValidWhatsApp } from '../../utils/whatsapp';
import { formatPhone } from '../../utils/format';
import { instagramUrl, facebookUrl } from '../../utils/social';

export function Footer() {
  const { settings, categories } = useStore();
  const year = new Date().getFullYear();
  const hasWhats = isValidWhatsApp(settings.whatsapp);

  return (
    <footer className="mt-24 border-t border-stone-200 bg-white">
      <div className="container-page grid gap-12 py-14 md:grid-cols-2 lg:grid-cols-12">
        <div className="lg:col-span-4">
          <StoreLogo />
          {settings.tagline && <p className="mt-4 max-w-xs text-sm leading-relaxed text-stone-500">{settings.tagline}</p>}
          <div className="mt-6 flex gap-2">
            {settings.instagram && (
              <a
                href={instagramUrl(settings.instagram)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition hover:border-stone-900 hover:text-stone-900"
                aria-label="Instagram"
              >
                <InstagramIcon className="size-[18px]" />
              </a>
            )}
            {settings.facebook && (
              <a
                href={facebookUrl(settings.facebook)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition hover:border-stone-900 hover:text-stone-900"
                aria-label="Facebook"
              >
                <FacebookIcon className="size-[18px]" />
              </a>
            )}
            {hasWhats && (
              <a
                href={buildWhatsAppLink(settings.whatsapp, `Olá, ${settings.name}!`)}
                target="_blank"
                rel="noopener noreferrer"
                className="flex size-10 items-center justify-center rounded-full border border-stone-200 text-stone-600 transition hover:border-[#25D366] hover:text-[#25D366]"
                aria-label="WhatsApp"
              >
                <WhatsAppIcon className="size-[18px]" />
              </a>
            )}
          </div>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-stone-900">Navegação</h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-500">
            <li><Link className="hover:text-stone-900" to="/">Início</Link></li>
            <li><Link className="hover:text-stone-900" to="/produtos">Todos os produtos</Link></li>
            <li><Link className="hover:text-stone-900" to="/lista">Minha lista</Link></li>
            <li><Link className="hover:text-stone-900" to="/sobre">Sobre</Link></li>
            <li><Link className="hover:text-stone-900" to="/contato">Contato</Link></li>
          </ul>
        </div>

        <div className="lg:col-span-2">
          <h3 className="text-sm font-semibold text-stone-900">Categorias</h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-500">
            {categories.slice(0, 6).map((c) => (
              <li key={c.id}>
                <Link className="hover:text-stone-900" to={`/produtos?categoria=${c.slug}`}>
                  {c.name}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div className="lg:col-span-4">
          <h3 className="text-sm font-semibold text-stone-900">Atendimento</h3>
          <ul className="mt-4 space-y-3 text-sm text-stone-500">
            {hasWhats && (
              <li className="flex gap-3">
                <WhatsAppIcon className="mt-0.5 size-4 shrink-0" />
                {formatPhone(settings.whatsapp)}
              </li>
            )}
            {settings.phone && (
              <li className="flex gap-3">
                <Phone className="mt-0.5 size-4 shrink-0" />
                {settings.phone}
              </li>
            )}
            {settings.email && (
              <li className="flex gap-3">
                <Mail className="mt-0.5 size-4 shrink-0" />
                <a href={`mailto:${settings.email}`} className="break-all hover:text-stone-900">
                  {settings.email}
                </a>
              </li>
            )}
            {settings.address && (
              <li className="flex gap-3">
                <MapPin className="mt-0.5 size-4 shrink-0" />
                {settings.address}
              </li>
            )}
            {settings.openingHours && (
              <li className="flex gap-3">
                <Clock className="mt-0.5 size-4 shrink-0" />
                {settings.openingHours}
              </li>
            )}
          </ul>
        </div>
      </div>
      <div className="border-t border-stone-100">
        <div className="container-page flex flex-col gap-2 py-6 text-xs text-stone-400 sm:flex-row sm:items-center sm:justify-between">
          <p>
            © {year} {settings.name}. Todos os direitos reservados.
          </p>
          <p>Preços e disponibilidade sujeitos a confirmação pelo WhatsApp.</p>
        </div>
      </div>
    </footer>
  );
}
