import { NavLink }        from 'react-router-dom';
import { clsx }           from 'clsx';
import { useThemeStore }  from '../../store/theme';
import { useAuthStore }   from '../../store/auth';
import { useSignalsStore } from '../../store/signals';

const navItems = [
  { to: '/dashboard', label: 'Sinais',   icon: '⚡' },
  { to: '/matches',   label: 'Partidas', icon: '📋' },
  { to: '/bankroll',  label: 'Banca',    icon: '💰' },
];

export function Sidebar() {
  const { theme, toggleTheme } = useThemeStore();
  const logout    = useAuthStore(s => s.logout);
  const connected = useSignalsStore(s => s.connected);

  return (
    <aside className="flex flex-col w-56 min-h-screen border-r border-[var(--color-border)] bg-[var(--color-surface)] p-4 gap-6">
      {/* Logo */}
      <div className="flex items-center gap-2 px-2 pt-2">
        <span className="text-xl">⚽</span>
        <span className="font-mono font-bold text-base tracking-tight text-[var(--color-text)]">
          IFS<span className="text-emerald-400">bets</span>
        </span>
        <span
          className={clsx(
            'ml-auto w-2 h-2 rounded-full',
            connected ? 'bg-emerald-400 animate-pulse' : 'bg-slate-600',
          )}
          title={connected ? 'WS conectado' : 'WS desconectado'}
        />
      </div>

      {/* Nav */}
      <nav className="flex flex-col gap-1 flex-1">
        {navItems.map(item => (
          <NavLink
            key={item.to}
            to={item.to}
            className={({ isActive }) => clsx(
              'flex items-center gap-3 px-3 py-2.5 rounded text-sm transition-all duration-150',
              isActive
                ? 'bg-emerald-400/10 text-emerald-400 font-medium'
                : 'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-white/5',
            )}
          >
            <span>{item.icon}</span>
            {item.label}
          </NavLink>
        ))}
      </nav>

      {/* Footer */}
      <div className="flex flex-col gap-2 border-t border-[var(--color-border)] pt-4">
        <button
          onClick={toggleTheme}
          className="flex items-center gap-2 px-3 py-2 rounded text-sm text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-white/5 transition-all"
        >
          {theme === 'dark' ? '☀️' : '🌙'}
          {theme === 'dark' ? 'Modo claro' : 'Modo escuro'}
        </button>
        <button
          onClick={logout}
          className="flex items-center gap-2 px-3 py-2 rounded text-sm text-red-400/70 hover:text-red-400 hover:bg-red-400/5 transition-all"
        >
          ↩ Sair
        </button>
      </div>
    </aside>
  );
}