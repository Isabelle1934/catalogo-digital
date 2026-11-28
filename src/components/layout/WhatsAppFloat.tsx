import { useStore } from '../../contexts/StoreContext';
import { buildWhatsAppLink, isValidWhatsApp } from '../../utils/whatsapp';
import { WhatsAppIcon } from './BrandIcons';

export function WhatsAppFloat() {
  const { settings } = useStore();
  if (!isValidWhatsApp(settings.whatsapp)) return null;

  return (
    <a
      href={buildWhatsAppLink(settings.whatsapp, `Olá, ${settings.name}! Vim pelo catálogo e gostaria de atendimento.`)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Falar no WhatsApp"
      className="group fixed right-4 bottom-4 z-40 flex items-center gap-2 rounded-full bg-[#25D366] p-3.5 text-white shadow-lg shadow-emerald-900/20 transition-all hover:scale-105 hover:shadow-xl sm:right-6 sm:bottom-6"
    >
      <WhatsAppIcon className="size-6" />
      <span className="hidden max-w-0 overflow-hidden text-sm font-semibold whitespace-nowrap transition-all duration-300 group-hover:max-w-40 group-hover:pr-1 sm:inline">
        Fale conosco
      </span>
    </a>
  );
}
