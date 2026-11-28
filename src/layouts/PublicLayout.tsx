import { Outlet } from 'react-router-dom';
import { Header } from '../components/layout/Header';
import { Footer } from '../components/layout/Footer';
import { WhatsAppFloat } from '../components/layout/WhatsAppFloat';
import { useStore } from '../contexts/StoreContext';
import { PageLoader } from '../components/ui/Misc';

export function PublicLayout() {
  const { ready } = useStore();
  return (
    <div className="flex min-h-screen flex-col">
      <a
        href="#conteudo"
        className="sr-only z-[100] rounded-full bg-stone-900 px-4 py-2 text-white focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Pular para o conteúdo
      </a>
      <Header />
      <main id="conteudo" className="flex-1">
        {ready ? <Outlet /> : <PageLoader />}
      </main>
      <Footer />
      <WhatsAppFloat />
    </div>
  );
}
