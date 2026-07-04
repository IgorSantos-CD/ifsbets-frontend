import { clsx } from 'clsx';

interface Props extends React.InputHTMLAttributes<HTMLInputElement> {
  label?: string;
  error?: string;
}

export function Input({ label, error, className, ...props }: Props) {
  return (
    <div className="flex flex-col gap-1.5">
      {label && (
        <label className="text-xs font-medium text-[var(--color-muted)] uppercase tracking-widest">
          {label}
        </label>
      )}
      <input
        className={clsx(
          'w-full rounded border bg-[var(--color-bg)] px-3 py-2.5',
          'text-sm text-[var(--color-text)] placeholder:text-[var(--color-muted)]',
          'border-[var(--color-border)] focus:border-emerald-400/60',
          'focus:outline-none focus:ring-1 focus:ring-emerald-400/20',
          'transition-colors duration-150 font-mono',
          error && 'border-red-400/60 focus:border-red-400/60',
          className,
        )}
        {...props}
      />
      {error && <p className="text-xs text-red-400">{error}</p>}
    </div>
  );
}