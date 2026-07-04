import { clsx } from 'clsx';

interface Props {
  children:   React.ReactNode;
  className?: string;
  onClick?:   () => void;
}

export function Card({ children, className, onClick }: Props) {
  return (
    <div
      onClick={onClick}
      className={clsx(
        'rounded-lg border bg-[var(--color-surface)] border-[var(--color-border)]',
        'transition-all duration-200',
        onClick && 'cursor-pointer hover:border-emerald-400/40 hover:shadow-lg hover:shadow-emerald-400/5',
        className,
      )}
    >
      {children}
    </div>
  );
}