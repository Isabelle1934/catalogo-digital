import { useEffect, useRef, useState, type FormEvent } from 'react';
import { KeyRound } from 'lucide-react';
import type { StoreSettings } from '../../types';
import { useStore } from '../../contexts/StoreContext';
import { useToast } from '../../contexts/ToastContext';
import { usePageTitle, useUnsavedChanges } from '../../hooks';
import { AdminPageHeader, Card } from '../../components/admin/AdminUI';
import { ImageInput } from '../../components/admin/ImageInput';
import { Button } from '../../components/ui/Button';
import { Input, Switch, Textarea } from '../../components/ui/Form';
import { applyTheme, isHexColor, readableForeground } from '../../utils/color';
import { isValidWhatsApp, normalizeWhatsApp } from '../../utils/whatsapp';
import { changeCredentials } from '../../services/authService';

type Errors = Partial<Record<'name' | 'whatsapp' | 'email' | 'primary' | 'accent' | 'title', string>>;

const presets = [
  { name: 'Grafite', primary: '#1c1917', accent: '#a16207' },
  { name: 'Marinho', primary: '#1e293b', accent: '#0ea5e9' },
  { name: 'Floresta', primary: '#14532d', accent: '#ca8a04' },
  { name: 'Vinho', primary: '#4c0519', accent: '#e11d48' },
  { name: 'Terracota', primary: '#7c2d12', accent: '#ea580c' },
  { name: 'Lavanda', primary: '#3b0764', accent: '#a855f7' },
];

export function StoreSettingsPage() {
  usePageTitle('Personalização');
  const { settings, updateSettings } = useStore();
  const toast = useToast();
  const [form, setForm] = useState<StoreSettings>(settings);
  const [errors, setErrors] = useState<Errors>({});
  const dirty = JSON.stringify(form) !== JSON.stringify(settings);
  useUnsavedChanges(dirty);

  // A prévia de cores altera o tema global; ao sair sem salvar, restaura as cores salvas
  const savedColors = useRef(settings.colors);
  savedColors.current = settings.colors;
  useEffect(() => () => applyTheme(savedColors.current.primary, savedColors.current.accent), []);

  const set = <K extends keyof StoreSettings>(key: K, value: StoreSettings[K]) => setForm((f) => ({ ...f, [key]: value }));
  const setBanner = (key: keyof StoreSettings['banner'], value: string) => setForm((f) => ({ ...f, banner: { ...f.banner, [key]: value } }));
  const setColor = (key: 'primary' | 'accent', value: string) => {
    setForm((f) => ({ ...f, colors: { ...f.colors, [key]: value } }));
    setErrors((e) => ({ ...e, [key]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const errs: Errors = {};
    if (form.name.trim().length < 2) errs.name = 'Informe o nome da empresa.';
    if (!form.banner.title.trim()) errs.title = 'Informe o título do banner.';
    if (form.whatsapp.trim() && !isValidWhatsApp(form.whatsapp)) errs.whatsapp = 'Número inválido. Use DDI + DDD + número, ex.: 5511999999999.';
    if (form.email.trim() && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) errs.email = 'E-mail inválido.';
    if (!isHexColor(form.colors.primary)) errs.primary = 'Use uma cor hexadecimal, ex.: #1c1917';
    if (!isHexColor(form.colors.accent)) errs.accent = 'Use uma cor hexadecimal, ex.: #a16207';
    setErrors(errs);
    if (Object.keys(errs).length) {
      toast.error('Corrija os campos destacados');
      return;
    }
    try {
      const clean: StoreSettings = {
        ...form,
        name: form.name.trim(),
        whatsapp: form.whatsapp.trim() ? normalizeWhatsApp(form.whatsapp) : '',
        email: form.email.trim(),
      };
      updateSettings(clean);
      setForm(clean);
      toast.success('Personalização salva', 'As alterações já estão visíveis na loja.');
    } catch (err) {
      toast.error('Não foi possível salvar', err instanceof Error ? err.message : undefined);
    }
  };

  const discard = () => {
    setForm(settings);
    setErrors({});
    applyTheme(settings.colors.primary, settings.colors.accent);
  };

  return (
    <>
      <form onSubmit={submit} noValidate>
        <AdminPageHeader title="Personalização da loja" description="Identidade visual, banner e informações comerciais." />

        <div className="space-y-6">
          <Card title="Identidade">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Nome da empresa" required value={form.name} error={errors.name} maxLength={60} onChange={(e) => set('name', e.target.value)} />
              <Input label="Slogan" value={form.tagline} maxLength={80} onChange={(e) => set('tagline', e.target.value)} placeholder="Ex.: Moda e estilo de vida" />
              <div className="sm:col-span-2">
                <ImageInput label="Logotipo" value={form.logo} onChange={(v) => set('logo', v)} aspect="aspect-[3/2]" maxSize={400} contain />
                <p className="mt-2 text-xs text-stone-500">Sem logotipo, exibimos um monograma com as iniciais. Prefira PNG/SVG com fundo transparente.</p>
              </div>
              <div className="sm:col-span-2">
                <Textarea label="Descrição da empresa" rows={5} value={form.about} maxLength={1200} onChange={(e) => set('about', e.target.value)} hint="Exibida na página inicial e na página Sobre." />
              </div>
            </div>
          </Card>

          <Card title="Banner principal">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input label="Chamada (acima do título)" value={form.banner.eyebrow} maxLength={40} onChange={(e) => setBanner('eyebrow', e.target.value)} placeholder="Ex.: Nova coleção" />
              <Input label="Texto do botão" value={form.banner.ctaLabel} maxLength={30} onChange={(e) => setBanner('ctaLabel', e.target.value)} />
              <Input wrapperClassName="sm:col-span-2" label="Título" required error={errors.title} value={form.banner.title} maxLength={90} onChange={(e) => setBanner('title', e.target.value)} />
              <div className="sm:col-span-2">
                <Textarea label="Subtítulo" rows={2} value={form.banner.subtitle} maxLength={240} onChange={(e) => setBanner('subtitle', e.target.value)} />
              </div>
              <div className="sm:col-span-2">
                <ImageInput label="Imagem do banner" value={form.banner.image} onChange={(v) => setBanner('image', v)} aspect="aspect-video" maxSize={1800} />
              </div>
            </div>
          </Card>

          <Card title="Cores" description="Aplicadas em botões, destaques e selos. A pré-visualização é imediata.">
            <div className="flex flex-wrap gap-2">
              {presets.map((p) => (
                <button
                  key={p.name}
                  type="button"
                  onClick={() => {
                    setForm((f) => ({ ...f, colors: { primary: p.primary, accent: p.accent } }));
                    applyTheme(p.primary, p.accent);
                  }}
                  className="flex items-center gap-2 rounded-full border border-stone-200 py-1.5 pr-3.5 pl-1.5 text-sm hover:border-stone-400"
                >
                  <span className="flex">
                    <span className="size-6 rounded-full ring-2 ring-white" style={{ background: p.primary }} />
                    <span className="-ml-2 size-6 rounded-full ring-2 ring-white" style={{ background: p.accent }} />
                  </span>
                  {p.name}
                </button>
              ))}
            </div>
            <div className="mt-6 grid gap-5 sm:grid-cols-2">
              <ColorField label="Cor principal" value={form.colors.primary} error={errors.primary} onChange={(v) => setColor('primary', v)} other={form.colors.accent} which="primary" />
              <ColorField label="Cor de destaque" value={form.colors.accent} error={errors.accent} onChange={(v) => setColor('accent', v)} other={form.colors.primary} which="accent" />
            </div>
            <div className="mt-6 flex flex-wrap items-center gap-3 rounded-xl bg-stone-50 p-4">
              <span className="text-xs font-medium text-stone-500">Prévia:</span>
              <span className="rounded-full px-5 py-2.5 text-sm font-medium" style={{ background: form.colors.primary, color: readableForeground(form.colors.primary) }}>
                Botão principal
              </span>
              <span className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase" style={{ background: form.colors.accent, color: readableForeground(form.colors.accent) }}>
                -20%
              </span>
            </div>
          </Card>

          <Card title="Contato e redes sociais">
            <div className="grid gap-5 sm:grid-cols-2">
              <Input
                label="WhatsApp"
                inputMode="tel"
                value={form.whatsapp}
                error={errors.whatsapp}
                onChange={(e) => (set('whatsapp', e.target.value), setErrors((x) => ({ ...x, whatsapp: undefined })))}
                placeholder="5511999999999"
                hint="Com DDI e DDD, apenas números. Recebe as solicitações de orçamento."
              />
              <Input label="Telefone fixo" value={form.phone} onChange={(e) => set('phone', e.target.value)} placeholder="(11) 3333-4444" />
              <Input label="E-mail" type="email" value={form.email} error={errors.email} onChange={(e) => (set('email', e.target.value), setErrors((x) => ({ ...x, email: undefined })))} />
              <Input label="Horário de atendimento" value={form.openingHours} onChange={(e) => set('openingHours', e.target.value)} placeholder="Seg. a sex. 9h às 18h" />
              <Input wrapperClassName="sm:col-span-2" label="Endereço" value={form.address} onChange={(e) => set('address', e.target.value)} />
              <Input label="Instagram" value={form.instagram} onChange={(e) => set('instagram', e.target.value)} placeholder="@sualoja" />
              <Input label="Facebook" value={form.facebook} onChange={(e) => set('facebook', e.target.value)} placeholder="Página ou URL" />
            </div>
          </Card>

          <Card title="Exibição">
            <Switch
              checked={form.showPrices}
              onChange={(v) => set('showPrices', v)}
              label="Exibir preços no catálogo"
              description="Desative para mostrar todos os produtos como “Sob consulta” (comum em distribuidoras e atacado)."
            />
          </Card>
        </div>

        <div className="sticky bottom-0 z-20 -mx-4 mt-6 flex items-center justify-end gap-2 border-t border-stone-200 bg-white/90 px-4 py-3 backdrop-blur sm:-mx-8 sm:px-8">
          {dirty && <span className="mr-auto text-xs text-stone-500">Alterações não salvas</span>}
          <Button variant="secondary" onClick={discard} disabled={!dirty}>
            Descartar
          </Button>
          <Button type="submit" disabled={!dirty}>
            Salvar alterações
          </Button>
        </div>
      </form>

      <CredentialsCard />
    </>
  );
}

function ColorField({
  label,
  value,
  error,
  onChange,
  other,
  which,
}: {
  label: string;
  value: string;
  error?: string;
  onChange: (v: string) => void;
  other: string;
  which: 'primary' | 'accent';
}) {
  const update = (v: string) => {
    onChange(v);
    if (isHexColor(v)) (which === 'primary' ? applyTheme(v, other) : applyTheme(other, v));
  };
  return (
    <div className="flex items-start gap-3">
      <input
        type="color"
        aria-label={`${label} (seletor)`}
        value={isHexColor(value) && value.length === 7 ? value : '#000000'}
        onChange={(e) => update(e.target.value)}
        className="mt-[26px] h-11 w-14 shrink-0 cursor-pointer rounded-xl border border-stone-200 bg-white p-1"
      />
      <Input wrapperClassName="flex-1" label={label} value={value} error={error} maxLength={7} onChange={(e) => update(e.target.value)} />
    </div>
  );
}

function CredentialsCard() {
  const toast = useToast();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPwd, setConfirmPwd] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (username.trim().length < 3) return setError('O usuário deve ter ao menos 3 caracteres.');
    if (password.length < 6) return setError('A senha deve ter ao menos 6 caracteres.');
    if (password !== confirmPwd) return setError('As senhas não conferem.');
    setLoading(true);
    try {
      await changeCredentials(username, password);
      toast.success('Acesso atualizado', 'Use os novos dados no próximo login.');
      setUsername('');
      setPassword('');
      setConfirmPwd('');
      setError('');
    } catch (err) {
      toast.error('Não foi possível salvar', err instanceof Error ? err.message : undefined);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card
      title="Acesso ao painel"
      description="Altera o usuário e a senha da autenticação demonstrativa neste navegador."
      className="mt-10"
    >
      <form onSubmit={submit} noValidate className="grid gap-4 sm:grid-cols-3">
        <Input label="Novo usuário" autoComplete="username" value={username} onChange={(e) => (setUsername(e.target.value), setError(''))} />
        <Input label="Nova senha" type="password" autoComplete="new-password" value={password} onChange={(e) => (setPassword(e.target.value), setError(''))} />
        <Input label="Confirmar senha" type="password" autoComplete="new-password" value={confirmPwd} onChange={(e) => (setConfirmPwd(e.target.value), setError(''))} />
        {error && <p className="text-xs font-medium text-red-600 sm:col-span-3">{error}</p>}
        <div className="flex flex-col gap-3 sm:col-span-3 sm:flex-row sm:items-center sm:justify-between">
          <p className="text-xs text-stone-500">
            Lembre-se: sem backend, isto não impede acesso técnico ao painel. Serve apenas para demonstração.
          </p>
          <Button type="submit" variant="secondary" loading={loading} icon={<KeyRound className="size-4" />}>
            Atualizar acesso
          </Button>
        </div>
      </form>
    </Card>
  );
}
