import { useEffect, useState, type FormEvent } from 'react';
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom';
import { Heart, Menu, Search, X } from 'lucide-react';
import { useCart } from '../../contexts/CartContext';
import { useStore } from '../../contexts/StoreContext';
import { StoreLogo } from './StoreLogo';
import { cn } from '../../utils/cn';

const navItems = [
  { to: '/', label: 'Início', end: true },
  { to: '/produtos', label: 'Produtos' },
  { to: '/sobre', label: 'Sobre' },
  { to: '/contato', label: 'Contato' },
];

export function Header() {
  const { count } = useCart();
  const { categories } = useStore();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [query, setQuery] = useState('');
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => setOpen(false), [location.pathname, location.search]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    document.body.style.overflow = open ? 'hidden' : '';
    return () => {
      document.body.style.overflow = '';
    };
  }, [open]);

  const submitSearch = (e: FormEvent) => {
    e.preventDefault();
    const q = query.trim();
    navigate(q ? `/produtos?q=${encodeURIComponent(q)}` : '/produtos');
    setQuery('');
  };

  return (
    <header
      className={cn(
        'sticky top-0 z-50 border-b transition-all duration-300',
        scrolled ? 'border-stone-200/80 bg-white/85 shadow-sm shadow-stone-900/[0.03] backdrop-blur-xl' : 'border-transparent bg-stone-50',
      )}
    >
      <div className="container-page flex h-16 items-center gap-4 sm:h-[72px]">
        <button
          className="-ml-2 rounded-full p-2 text-stone-700 hover:bg-stone-100 lg:hidden"
          onClick={() => setOpen(true)}
          aria-label="Abrir menu"
        >
          <Menu className="size-5" />
        </button>

        <Link to="/" className="min-w-0 shrink" aria-label="Página inicial">
          <StoreLogo />
        </Link>

        <nav className="ml-8 hidden items-center gap-1 lg:flex" aria-label="Principal">
          {navItems.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                cn(
                  'rounded-full px-4 py-2 text-sm font-medium transition',
                  isActive ? 'text-stone-900' : 'text-stone-500 hover:text-stone-900',
                )
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="ml-auto flex items-center gap-1 sm:gap-2">
          <form onSubmit={submitSearch} className="relative hidden md:block" role="search">
            <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-stone-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Buscar produtos"
              aria-label="Buscar produtos"
              className="h-10 w-56 rounded-full border border-stone-200 bg-white pr-4 pl-10 text-sm outline-none transition placeholder:text-stone-400 focus:w-72 focus:border-stone-900"
            />
          </form>
          <Link
            to="/produtos"
            className="rounded-full p-2.5 text-stone-700 transition hover:bg-stone-100 md:hidden"
            aria-label="Buscar produtos"
          >
            <Search className="size-5" />
          </Link>
          <Link
            to="/lista"
            className="relative flex items-center gap-2 rounded-full p-2.5 text-stone-700 transition hover:bg-stone-100 sm:px-4"
            aria-label={`Lista de interesse, ${count} itens`}
          >
            <Heart className="size-5" />
            <span className="hidden text-sm font-medium sm:inline">Minha lista</span>
            {count > 0 && (
              <span
                key={count}
                className="animate-scale-in absolute top-1 right-0.5 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-accent px-1 text-[10px] font-bold text-accent-fg sm:static sm:h-5 sm:min-w-5"
              >
                {count > 99 ? '99+' : count}
              </span>
            )}
          </Link>
        </div>
      </div>

      {/* Menu mobile */}
      {open && (
        <div className="fixed inset-0 z-[60] lg:hidden">
          <div className="animate-fade-in absolute inset-0 bg-stone-950/40" onClick={() => setOpen(false)} />
          <aside className="animate-fade-up absolute inset-y-0 left-0 flex w-[86%] max-w-sm flex-col bg-white shadow-2xl">
            <div className="flex h-16 items-center justify-between border-b border-stone-100 px-4">
              <StoreLogo />
              <button className="rounded-full p-2 text-stone-600 hover:bg-stone-100" onClick={() => setOpen(false)} aria-label="Fechar menu">
                <X className="size-5" />
              </button>
            </div>
            <form onSubmit={submitSearch} className="relative p-4" role="search">
              <Search className="pointer-events-none absolute top-1/2 left-7.5 size-4 -translate-y-1/2 text-stone-400" />
              <input
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar produtos"
                aria-label="Buscar produtos"
                className="h-11 w-full rounded-full border border-stone-200 pr-4 pl-10 text-sm outline-none focus:border-stone-900"
              />
            </form>
            <nav className="flex flex-col px-2" aria-label="Menu mobile">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  className={({ isActive }) =>
                    cn('rounded-xl px-4 py-3 text-base font-medium', isActive ? 'bg-stone-100 text-stone-900' : 'text-stone-600')
                  }
                >
                  {item.label}
                </NavLink>
              ))}
            </nav>
            {categories.length > 0 && (
              <div className="mt-4 border-t border-stone-100 px-6 pt-5">
                <p className="text-xs font-semibold tracking-[0.15em] text-stone-400 uppercase">Categorias</p>
                <div className="mt-3 flex flex-col gap-1">
                  {categories.map((c) => (
                    <Link key={c.id} to={`/produtos?categoria=${c.slug}`} className="py-2 text-sm text-stone-700 hover:text-stone-900">
                      {c.name}
                    </Link>
                  ))}
                </div>
              </div>
            )}
          </aside>
        </div>
      )}
    </header>
  );
}
