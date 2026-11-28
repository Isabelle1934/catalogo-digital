import { useState, type FormEvent } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { ArrowLeft, Lock, ShieldAlert, User } from 'lucide-react';
import { useAuth } from '../../contexts/AuthContext';
import { usePageTitle } from '../../hooks';
import { Button } from '../../components/ui/Button';
import { Input } from '../../components/ui/Form';
import { StoreLogo } from '../../components/layout/StoreLogo';
import { DEFAULT_PASSWORD, DEFAULT_USERNAME, usingDefaultCredentials } from '../../services/authService';

export function LoginPage() {
  usePageTitle('Acesso administrativo');
  const { isAuthenticated, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/admin';

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const showDefaults = usingDefaultCredentials();

  if (isAuthenticated) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    if (!username.trim() || !password) {
      setError('Preencha usuário e senha.');
      return;
    }
    setLoading(true);
    const ok = await login(username, password);
    setLoading(false);
    if (ok) navigate(from, { replace: true });
    else setError('Usuário ou senha incorretos.');
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-stone-100/60 px-4 py-12">
      <div className="w-full max-w-md animate-fade-up">
        <Link to="/" className="mb-6 inline-flex items-center gap-1.5 text-sm text-stone-500 hover:text-stone-900">
          <ArrowLeft className="size-4" /> Voltar à loja
        </Link>
        <div className="rounded-3xl border border-stone-200 bg-white p-6 shadow-xl shadow-stone-900/5 sm:p-8">
          <StoreLogo />
          <h1 className="mt-6 text-2xl font-semibold tracking-tight">Painel administrativo</h1>
          <p className="mt-1 text-sm text-stone-500">Entre para gerenciar produtos, categorias e a aparência da loja.</p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <Input
              label="Usuário"
              autoComplete="username"
              leading={<User className="size-4" />}
              value={username}
              onChange={(e) => (setUsername(e.target.value), setError(''))}
              autoFocus
            />
            <Input
              label="Senha"
              type="password"
              autoComplete="current-password"
              leading={<Lock className="size-4" />}
              value={password}
              onChange={(e) => (setPassword(e.target.value), setError(''))}
              error={error || undefined}
            />
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Entrar
            </Button>
          </form>

          {showDefaults && (
            <p className="mt-5 rounded-xl bg-stone-50 px-4 py-3 text-center text-xs text-stone-500">
              Acesso de demonstração: <strong className="text-stone-800">{DEFAULT_USERNAME}</strong> /{' '}
              <strong className="text-stone-800">{DEFAULT_PASSWORD}</strong>
              <br />
              Altere em Personalização &gt; Acesso.
            </p>
          )}
        </div>
        <p className="mt-5 flex items-start gap-2 px-2 text-xs leading-relaxed text-stone-500">
          <ShieldAlert className="mt-px size-4 shrink-0" />
          Autenticação apenas demonstrativa. Como a aplicação não possui servidor, ela não protege os dados contra acesso de
          pessoas com conhecimento técnico.
        </p>
      </div>
    </div>
  );
}
