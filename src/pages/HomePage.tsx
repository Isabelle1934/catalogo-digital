import { useMemo } from 'react';
import { ArrowRight, BadgeCheck, MessageCircle, PackageSearch, Sparkles } from 'lucide-react';
import { useStore } from '../contexts/StoreContext';
import { usePageTitle } from '../hooks';
import { ButtonLink, buttonClasses } from '../components/ui/Button';
import { EmptyState, SectionHeading } from '../components/ui/Misc';
import { SafeImage } from '../components/ui/SafeImage';
import { ProductGrid } from '../components/product/ProductCard';
import { CategoryCard } from '../components/product/CategoryCard';
import { WhatsAppIcon } from '../components/layout/BrandIcons';
import { buildWhatsAppLink, isValidWhatsApp } from '../utils/whatsapp';

export function HomePage() {
  usePageTitle();
  const { settings, products, categories } = useStore();
  const { banner } = settings;
  const hasWhats = isValidWhatsApp(settings.whatsapp);

  const featured = useMemo(() => products.filter((p) => p.featured).slice(0, 8), [products]);
  const newest = useMemo(() => {
    const flagged = products.filter((p) => p.isNew);
    const list = flagged.length ? flagged : [...products];
    return list.sort((a, b) => b.createdAt.localeCompare(a.createdAt)).slice(0, 4);
  }, [products]);
  const counts = useMemo(() => {
    const m = new Map<string, number>();
    products.forEach((p) => m.set(p.categoryId, (m.get(p.categoryId) ?? 0) + 1));
    return m;
  }, [products]);

  const whatsLink = buildWhatsAppLink(settings.whatsapp, `Olá, ${settings.name}! Vim pelo catálogo e gostaria de atendimento.`);

  return (
    <>
      {/* Banner principal */}
      <section className="container-page pt-2 sm:pt-4">
        <div className="relative isolate overflow-hidden rounded-3xl bg-stone-900">
          <SafeImage
            src={banner.image}
            alt=""
            wrapperClassName="absolute inset-0 -z-10 bg-stone-800"
            className="scale-105 object-cover"
          />
          <div className="absolute inset-0 -z-10 bg-linear-to-t from-stone-950/90 via-stone-950/60 to-stone-950/25 sm:bg-linear-to-r sm:from-stone-950/85 sm:via-stone-950/55 sm:to-stone-950/10" />
          <div className="flex min-h-[480px] flex-col justify-end px-6 py-12 sm:min-h-[560px] sm:px-12 sm:py-16 lg:px-16">
            <div className="animate-fade-up max-w-2xl">
              {banner.eyebrow && (
                <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1.5 text-xs font-medium tracking-wide text-white ring-1 ring-white/20 backdrop-blur">
                  <Sparkles className="size-3.5" />
                  {banner.eyebrow}
                </span>
              )}
              <h1 className="mt-5 font-display text-4xl leading-[1.05] font-medium tracking-tight text-balance text-white sm:text-6xl">
                {banner.title}
              </h1>
              {banner.subtitle && <p className="mt-5 max-w-xl text-base leading-relaxed text-white/80 sm:text-lg">{banner.subtitle}</p>}
              <div className="mt-8 flex flex-col gap-3 sm:flex-row">
                <ButtonLink to="/produtos" size="lg" className="bg-white text-stone-900 hover:bg-stone-100" variant="secondary">
                  {banner.ctaLabel || 'Ver catálogo'}
                  <ArrowRight className="size-4" />
                </ButtonLink>
                {hasWhats && (
                  <a href={whatsLink} target="_blank" rel="noopener noreferrer" className={buttonClasses('whatsapp', 'lg')}>
                    <WhatsAppIcon className="size-5" />
                    Falar no WhatsApp
                  </a>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Diferenciais */}
      <section className="container-page mt-6">
        <div className="grid gap-px overflow-hidden rounded-2xl border border-stone-200 bg-stone-200 sm:grid-cols-3">
          {[
            { icon: MessageCircle, title: 'Atendimento direto', text: 'Tire dúvidas e receba orçamento pelo WhatsApp.' },
            { icon: BadgeCheck, title: 'Produtos selecionados', text: 'Qualidade e procedência garantidas.' },
            { icon: PackageSearch, title: 'Orçamento sem compromisso', text: 'Monte sua lista e envie em poucos cliques.' },
          ].map(({ icon: Icon, title, text }) => (
            <div key={title} className="flex items-start gap-4 bg-white p-5 sm:p-6">
              <Icon className="mt-0.5 size-5 shrink-0 text-accent" />
              <div>
                <p className="text-sm font-semibold text-stone-900">{title}</p>
                <p className="mt-0.5 text-sm text-stone-500">{text}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Categorias */}
      {categories.length > 0 && (
        <section className="container-page mt-20 sm:mt-28">
          <SectionHeading
            eyebrow="Categorias"
            title="Explore por categoria"
            action={
              <ButtonLink to="/produtos" variant="ghost" size="sm" className="self-start sm:self-auto">
                Ver tudo <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <div className="scrollbar-none -mx-4 flex snap-x gap-4 overflow-x-auto px-4 sm:mx-0 sm:grid sm:grid-cols-3 sm:overflow-visible sm:px-0 lg:grid-cols-5">
            {categories.map((c, i) => (
              <div key={c.id} className="w-[62%] shrink-0 snap-start sm:w-auto">
                <CategoryCard category={c} count={counts.get(c.id) ?? 0} index={i} />
              </div>
            ))}
          </div>
        </section>
      )}

      {/* Destaques */}
      <section className="container-page mt-20 sm:mt-28">
        <SectionHeading
          eyebrow="Destaques"
          title="Os mais procurados"
          description="Uma seleção especial dos nossos produtos favoritos."
          action={
            <ButtonLink to="/produtos" variant="secondary" size="sm" className="self-start sm:self-auto">
              Ver catálogo completo <ArrowRight className="size-4" />
            </ButtonLink>
          }
        />
        {featured.length ? (
          <ProductGrid products={featured} />
        ) : (
          <EmptyState
            icon={<Sparkles />}
            title="Nenhum produto em destaque"
            description="Marque produtos como destaque no painel administrativo para exibi-los aqui."
          />
        )}
      </section>

      {/* Sobre a empresa */}
      {settings.about && (
        <section className="container-page mt-20 sm:mt-28">
          <div className="grid items-center gap-10 overflow-hidden rounded-3xl bg-white p-6 ring-1 ring-stone-200 sm:p-10 lg:grid-cols-2 lg:gap-16 lg:p-14">
            <div>
              <p className="mb-2 text-xs font-semibold tracking-[0.18em] text-accent uppercase">Sobre nós</p>
              <h2 className="font-display text-3xl font-medium tracking-tight sm:text-4xl">{settings.name}</h2>
              <p className="mt-5 leading-relaxed whitespace-pre-line text-stone-600">{settings.about}</p>
              <div className="mt-8 grid grid-cols-3 gap-4 border-t border-stone-100 pt-8">
                <Stat value={products.length} label="Produtos" />
                <Stat value={categories.length} label="Categorias" />
                <Stat value={products.filter((p) => p.available).length} label="Disponíveis" />
              </div>
            </div>
            <SafeImage
              src={newest[0]?.images[0] ?? featured[0]?.images[0] ?? banner.image}
              alt=""
              wrapperClassName="aspect-[4/3] rounded-2xl"
            />
          </div>
        </section>
      )}

      {/* Novidades */}
      {newest.length > 0 && (
        <section className="container-page mt-20 sm:mt-28">
          <SectionHeading
            eyebrow="Novidades"
            title="Acabaram de chegar"
            action={
              <ButtonLink to="/produtos?ordem=newest" variant="ghost" size="sm" className="self-start sm:self-auto">
                Ver lançamentos <ArrowRight className="size-4" />
              </ButtonLink>
            }
          />
          <ProductGrid products={newest} />
        </section>
      )}

      {/* Chamada WhatsApp */}
      {hasWhats && (
        <section className="container-page mt-20 sm:mt-28">
          <div className="relative overflow-hidden rounded-3xl bg-brand px-6 py-12 text-center text-brand-fg sm:px-12 sm:py-16">
            <div className="pointer-events-none absolute -top-24 -right-24 size-72 rounded-full bg-accent opacity-20 blur-3xl" />
            <div className="pointer-events-none absolute -bottom-24 -left-24 size-72 rounded-full bg-accent opacity-10 blur-3xl" />
            <h2 className="relative mx-auto max-w-2xl font-display text-3xl font-medium tracking-tight text-balance sm:text-4xl">
              Encontrou algo que gostou? Fale com a gente.
            </h2>
            <p className="relative mx-auto mt-4 max-w-xl opacity-75">
              Monte sua lista de interesse e receba um orçamento personalizado direto no WhatsApp, sem compromisso.
            </p>
            <div className="relative mt-8 flex flex-col justify-center gap-3 sm:flex-row">
              <a href={whatsLink} target="_blank" rel="noopener noreferrer" className={buttonClasses('whatsapp', 'lg')}>
                <WhatsAppIcon className="size-5" />
                Chamar no WhatsApp
              </a>
              <ButtonLink to="/lista" size="lg" variant="secondary" className="bg-transparent text-current ring-current/30 hover:bg-white/10">
                Ver minha lista
              </ButtonLink>
            </div>
          </div>
        </section>
      )}
    </>
  );
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div>
      <p className="font-display text-3xl font-medium text-stone-900 tabular-nums">{value}</p>
      <p className="mt-1 text-xs tracking-wide text-stone-500 uppercase">{label}</p>
    </div>
  );
}
