import { useState, useEffect } from 'react';
import { clsx }                from 'clsx';
import { Card }                from '../ui/Card';
import { Badge }               from '../ui/Badge';
import { formatBRL, formatPct } from '../../utils/format';
import { calcKellyAmount }     from '../../utils/kelly';
import { getSignalStatus, formatCountdownLive } from '../../utils/signalStatus';
import { useBankrollStore }    from '../../store/bankroll';
import type { Signal }         from '../../types';

interface Props {
  signal: Signal;
  isNew?: boolean;
}

export function LiveSignalCard({ signal, isNew }: Props) {
  const balance  = useBankrollStore(s => s.balance);
  const kelly    = signal.kelly.fractional_kelly;
  const amount   = calcKellyAmount(balance, kelly);
  const isDraw   = signal.strategy === 'draw_confirmed_profile';
  const matchup  = signal.matchup.matchup_key.replace(/_vs_/g, ' × ').replace(/_/g, ' ');
  const prob     = signal.prediction.estimated_probability;

  const [status, setStatus]     = useState(() => getSignalStatus(signal.match_datetime));
  const [countdown, setCountdown] = useState(() => formatCountdownLive(signal.match_datetime));

  // Atualiza countdown a cada 30 segundos
  useEffect(() => {
    const interval = setInterval(() => {
      setStatus(getSignalStatus(signal.match_datetime));
      setCountdown(formatCountdownLive(signal.match_datetime));
    }, 30000);
    return () => clearInterval(interval);
  }, [signal.match_datetime]);

  const isLive    = status === 'live';
  const isExpired = status === 'expired';

  return (
    <Card className={clsx(
      'p-4 flex flex-col gap-3 transition-all duration-500',
      isNew     && 'animate-slide-in ring-1 ring-emerald-400/40',
      isLive    && 'ring-1 ring-red-400/40',
      isExpired && 'opacity-40 grayscale',
    )}>
      {/* Header */}
      <div className="flex items-start justify-between gap-2">
        <div className="flex flex-col gap-1">
          <span className="font-mono font-semibold text-sm text-[var(--color-text)] leading-tight">
            {matchup}
          </span>
          <span className="text-xs text-[var(--color-muted)]">
            {signal.match_datetime
              ? new Date(signal.match_datetime).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })
              : '—'
            }
          </span>
        </div>
        <div className="flex flex-col items-end gap-1">
          <Badge variant={isDraw ? 'draw' : 'goals'}>
            {isDraw ? 'EMPATE' : 'GOLS'}
          </Badge>
          {/* Status badge */}
          {isExpired && <Badge variant="neutral">EXPIRADO</Badge>}
          {isLive    && (
            <span className="font-mono text-xs font-bold text-red-400 animate-pulse">
              ● AO VIVO
            </span>
          )}
          {!isLive && !isExpired && (
            <span className={clsx(
              'font-mono text-xs font-bold',
              signal.minutes_until_start !== null && signal.minutes_until_start <= 15
                ? 'text-amber-400'
                : 'text-[var(--color-muted)]',
            )}>
              {countdown}
            </span>
          )}
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-3 gap-3 text-center">
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest">Mercado</span>
          <span className="text-sm font-mono font-medium text-[var(--color-text)]">
            {signal.market.replace(/_/g, ' ')}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest">Prob.</span>
          <span className={clsx('text-sm font-mono font-medium', isDraw ? 'text-emerald-400' : 'text-amber-400')}>
            {formatPct(prob)}
          </span>
        </div>
        <div className="flex flex-col gap-0.5">
          <span className="text-[10px] text-[var(--color-muted)] uppercase tracking-widest">Kelly</span>
          <span className="text-sm font-mono font-medium text-[var(--color-text)]">
            {formatPct(kelly)}
          </span>
        </div>
      </div>

      {/* H2H */}
      <div className="flex items-center gap-3 text-xs border-t border-[var(--color-border)] pt-3">
        <span className="text-[var(--color-muted)]">H2H</span>
        <span className="font-mono text-[var(--color-text)]">{signal.matchup.h2h_total_games} jogos</span>
        {signal.matchup.h2h_games_with_draw_at_7 !== null && (
          <>
            <span className="text-[var(--color-muted)]">·</span>
            <span className="font-mono text-emerald-400">
              {signal.matchup.h2h_games_with_draw_at_7} empates min7
            </span>
          </>
        )}
      </div>

      {/* Kelly em reais */}
      {balance > 0 && !isExpired && (
        <div className={clsx(
          'flex items-center justify-between rounded px-3 py-2',
          isDraw ? 'bg-emerald-400/10' : 'bg-amber-400/10',
        )}>
          <span className="text-xs text-[var(--color-muted)]">Apostar</span>
          <span className={clsx('font-mono font-bold text-sm', isDraw ? 'text-emerald-400' : 'text-amber-400')}>
            {formatBRL(amount)}
          </span>
        </div>
      )}
    </Card>
  );
}