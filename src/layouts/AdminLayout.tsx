import { useEffect, useState } from 'react';
import { Link, NavLink, Navigate, Outlet, useLocation } from 'react-router-dom';
import { Database, ExternalLink, FolderTree, LayoutDashboard, LogOut, Menu, Package, Palette, ShieldAlert, X } from 'lucide-react';
import { useAuth } from '../contexts/AuthContext';
import { useStore } from '../contexts/StoreContext';
import { StoreLogo } from '../components/layout/StoreLogo';
import { PageLoader } from '../components/ui/Misc';
import { cn } from '../utils/cn';

const nav = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/produtos', label: 'Produtos', icon: Package },
  { to: '/admin/categorias', label: 'Categorias', icon: FolderTree },
  { to: '/admin/loja', label: 'Personalização', icon: Palette },
  { to: '/admin/dados', label: 'Dados', icon: Database },
];

export function AdminLayout() {
  const { isAuthenticated, logout } = useAuth();
  const { ready } = useStore();
  const location = useLocation();
  const [open, setOpen] = useState(false);

  useEffect(() => setOpen(false), [location.pathname]);

  if (!isAuthenticated) return <Navigate to="/admin/login" replace state={{ from: location.pathname }} />;

  const sidebar = (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between px-5">
        <Link to="/admin" className="min-w-0">
          <StoreLogo />
        </Link>
        <button className="rounded-full p-2 text-stone-500 hover:bg-stone-100 lg:hidden" onClick={() => setOpen(false)} aria-label="Fechar menu">
          <X className="size-5" />
        </button>
      </div>
      <p className="px-5 pt-4 pb-2 text-[11px] font-semibold tracking-[0.15em] text-stone-400 uppercase">Painel</p>
      <nav className="flex flex-col gap-0.5 px-3" aria-label="Administração">
        {nav.map(({ to, label, icon: Icon, end }) => (
          <NavLink
            key={to}
            to={to}
            end={end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition',
                isActive ? 'bg-stone-900 text-white' : 'text-stone-600 hover:bg-stone-100 hover:text-stone-900',
              )
            }
          >
            <Icon className="size-[18px]" />
            {label}
          </NavLink>
        ))}
      </nav>
      <div className="mt-auto space-y-1 border-t border-stone-100 p-3">
        <Link to="/" target="_blank" className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-600 hover:bg-stone-100">
          <ExternalLink className="size-[18px]" /> Ver loja
        </Link>
        <button onClick={logout} className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-stone-600 hover:bg-red-50 hover:text-red-600">
          <LogOut className="size-[18px]" /> Sair
        </button>
      </div>
    </div>
  );

  return (
    <div className="min-h-screen bg-stone-100/60">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 border-r border-stone-200 bg-white lg:block">{sidebar}</aside>

      {open && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-stone-950/40" onClick={() => setOpen(false)} />
          <aside className="animate-fade-up absolute inset-y-0 left-0 w-72 bg-white shadow-2xl">{sidebar}</aside>
        </div>
      )}

      <div className="lg:pl-64">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-stone-200 bg-white/90 px-4 backdrop-blur lg:hidden">
          <button className="-ml-1 rounded-full p-2 text-stone-700 hover:bg-stone-100" onClick={() => setOpen(true)} aria-label="Abrir menu">
            <Menu className="size-5" />
          </button>
          <span className="text-sm font-semibold">Painel administrativo</span>
        </header>

        <div className="border-b border-amber-200 bg-amber-50 px-4 py-2.5 text-xs text-amber-900 sm:px-8">
          <p className="flex items-start gap-2">
            <ShieldAlert className="mt-px size-4 shrink-0" />
            <span>
              <strong>Modo demonstração:</strong> o acesso a este painel não é seguro (não há servidor) e as alterações ficam salvas apenas
              neste navegador. Para publicá-las, exporte o catálogo em <Link to="/admin/dados" className="font-semibold underline">Dados</Link>.
            </span>
          </p>
        </div>

        <main className="mx-auto max-w-6xl px-4 py-8 sm:px-8 sm:py-10">{ready ? <Outlet /> : <PageLoader />}</main>
      </div>
    </div>
  );
}
