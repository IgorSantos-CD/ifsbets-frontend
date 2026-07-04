import { useState }    from 'react';
import { useNavigate } from 'react-router-dom';
import { login }       from '../api/auth';
import { useAuthStore } from '../store/auth';
import { requestNotificationPermission } from '../utils/notifications';
import { Input }   from '../components/ui/Input';
import { Button }  from '../components/ui/Button';
import { Spinner } from '../components/ui/Spinner';

export function LoginPage() {
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [error,    setError]    = useState('');
  const [loading,  setLoading]  = useState(false);

  const setToken = useAuthStore(s => s.setToken);
  const navigate = useNavigate();

  async function handleSubmit() {
    if (!username || !password) {
      setError('Preencha usuário e senha');
      return;
    }
    setLoading(true);
    setError('');
    try {
      const data = await login(username, password);
      setToken(data.access_token);
      await requestNotificationPermission();
      navigate('/dashboard', { replace: true });
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Erro desconhecido');
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen flex items-center justify-center p-4">
      {/* Grade de fundo */}
      <div
        className="absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: 'linear-gradient(var(--color-draw) 1px, transparent 1px), linear-gradient(90deg, var(--color-draw) 1px, transparent 1px)',
          backgroundSize: '40px 40px',
        }}
      />

      <div className="relative w-full max-w-sm flex flex-col gap-8">
        {/* Logo */}
        <div className="text-center">
          <div className="text-4xl mb-2">⚽</div>
          <h1 className="font-mono font-bold text-2xl tracking-tight">
            ifs<span className="text-emerald-400">bets</span>
          </h1>
          <p className="text-sm text-[var(--color-muted)] mt-1">
            Plataforma de análise · e-soccer
          </p>
        </div>

        {/* Form */}
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-6 flex flex-col gap-5 shadow-2xl shadow-black/40">
          <Input
            label="Usuário"
            type="text"
            placeholder="seu_usuario"
            value={username}
            onChange={e => setUsername(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            autoComplete="username"
          />
          <Input
            label="Senha"
            type="password"
            placeholder="••••••••"
            value={password}
            onChange={e => setPassword(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && handleSubmit()}
            error={error}
            autoComplete="current-password"
          />
          <Button
            onClick={handleSubmit}
            disabled={loading}
            className="w-full mt-1"
          >
            {loading ? <Spinner className="w-4 h-4 text-slate-950" /> : 'Entrar'}
          </Button>
        </div>

        <p className="text-center text-[10px] text-[var(--color-muted)] font-mono">
          ifsbets.com.br · Esoccer Battle 8min
        </p>
      </div>
    </div>
  );
}