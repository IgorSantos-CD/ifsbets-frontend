import { clsx } from 'clsx';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

const base = 'inline-flex items-center justify-center gap-2 rounded font-medium transition-all duration-150 disabled:opacity-50 disabled:cursor-not-allowed select-none';

const variants: Record<Variant, string> = {
  primary:   'bg-emerald-500 text-slate-950 hover:bg-emerald-400 active:scale-95 px-4 py-2 text-sm',
  secondary: 'bg-[var(--color-border)] text-[var(--color-text)] hover:bg-slate-600 px-4 py-2 text-sm',
  ghost:     'text-[var(--color-muted)] hover:text-[var(--color-text)] hover:bg-white/5 px-3 py-1.5 text-sm',
  danger:    'bg-red-500/15 text-red-400 border border-red-500/30 hover:bg-red-500/25 px-4 py-2 text-sm',
};

interface Props extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
}

export function Button({ variant = 'primary', className, children, ...props }: Props) {
  return (
    <button className={clsx(base, variants[variant], className)} {...props}>
      {children}
    </button>
  );
}