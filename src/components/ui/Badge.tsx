import { clsx } from 'clsx';

type Variant = 'draw' | 'goals' | 'neutral' | 'danger';

const styles: Record<Variant, string> = {
  draw:    'bg-emerald-400/15 text-emerald-400 border border-emerald-400/30',
  goals:   'bg-amber-400/15   text-amber-400   border border-amber-400/30',
  neutral: 'bg-slate-700/50   text-slate-300   border border-slate-600',
  danger:  'bg-red-400/15     text-red-400     border border-red-400/30',
};

interface Props {
  variant?:  Variant;
  children:  React.ReactNode;
  className?: string;
}

export function Badge({ variant = 'neutral', children, className }: Props) {
  return (
    <span className={clsx(
      'inline-flex items-center px-2 py-0.5 rounded text-xs font-mono font-medium tracking-wide',
      styles[variant],
      className,
    )}>
      {children}
    </span>
  );
}