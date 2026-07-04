import { useEffect, useState }  from 'react';
import { useSignalsFetch }      from '../hooks/useSignalsFetch';
import { useSignalsStore }      from '../store/signals';
import { useLiveSignalsStore }  from '../store/liveSignals';
import { SignalCard }           from '../components/signals/SignalCard';
import { LiveSignalCard }       from '../components/signals/LiveSignalCard';
import { Spinner }             from '../components/ui/Spinner';
import { getSignalStatus, getMinutesUntilStart } from '../utils/signalStatus';
import type { Signal }         from '../types';

function sortByUrgency(signals: Signal[]): Signal[] {
  return [...signals].sort((a, b) => {
    const ma = getMinutesUntilStart(a.match_datetime);
    const mb = getMinutesUntilStart(b.match_datetime);
    return ma - mb;
  });
}

export function DashboardPage() {
  useSignalsFetch();

  const { signals, connected, lastUpdated } = useSignalsStore();
  const liveSignals = useLiveSignalsStore(s => s.signals);

  const [newIds, setNewIds] = useState<Set<string>>(new Set());

  // Marca sinais novos por 5 segundos
  useEffect(() => {
    if (liveSignals.length === 0) return;
    const latest = liveSignals[0];
    setNewIds(prev => new Set(prev).add(latest.signal_id));
    const timer = setTimeout(() => {
      setNewIds(prev => {
        const next = new Set(prev);
        next.delete(latest.signal_id);
        return next;
      });
    }, 5000);
    return () => clearTimeout(timer);
  }, [liveSignals[0]?.signal_id]);

  const sortedLive   = sortByUrgency(liveSignals);
  const activeLive   = sortedLive.filter(s => getSignalStatus(s.match_datetime) !== 'expired');
  const expiredLive  = sortedLive.filter(s => getSignalStatus(s.match_datetime) === 'expired');
  const orderedLive  = [...activeLive, ...expiredLive];

  const drawSignals  = signals.filter(s => s.strategy === 'draw_confirmed_profile');
  const goalsSignals = signals.filter(s => s.strategy === 'goals_over_under');

  return (
    <div className="flex flex-col gap-8 max-w-6xl mx-auto">

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-mono font-bold text-xl text-[var(--color-text)]">Dashboard</h1>
          {lastUpdated && (
            <p className="text-xs text-[var(--color-muted)] mt-0.5">
              Atualizado {lastUpdated.toLocaleTimeString('pt-BR')}
            </p>
          )}
        </div>
        <span className={connected ? 'text-emerald-400 font-mono text-xs' : 'text-slate-500 font-mono text-xs'}>
          {connected ? '● AO VIVO' : '○ RECONECTANDO...'}
        </span>
      </div>

      {/* ── SEÇÃO 1: SINAIS AO VIVO (WebSocket) ── */}
      <section className="flex flex-col gap-3">
        <div className="flex items-center gap-3">
          <h2 className="text-xs font-mono font-semibold text-red-400 uppercase tracking-widest">
            ● Sinais ao Vivo
          </h2>
          {orderedLive.length > 0 && (
            <span className="text-xs font-mono text-[var(--color-muted)]">
              {activeLive.length} ativos · {expiredLive.length} expirados
            </span>
          )}
        </div>

        {orderedLive.length === 0 && (
          <div className="flex items-center gap-3 px-4 py-6 rounded-lg border border-dashed border-[var(--color-border)] text-[var(--color-muted)]">
            <Spinner className="w-4 h-4 text-[var(--color-muted)]" />
            <p className="text-sm">Aguardando sinais em tempo real via WebSocket...</p>
          </div>
        )}

        {orderedLive.length > 0 && (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
            {orderedLive.map(s => (
              <LiveSignalCard
                key={s.signal_id}
                signal={s}
                isNew={newIds.has(s.signal_id)}
              />
            ))}
          </div>
        )}
      </section>

      {/* ── SEÇÃO 2: SINAIS HISTÓRICOS (REST) ── */}
      <section className="flex flex-col gap-6">
        <h2 className="text-xs font-mono font-semibold text-[var(--color-muted)] uppercase tracking-widest border-t border-[var(--color-border)] pt-4">
          Sinais Históricos — Perfis H2H confirmados
        </h2>

        {signals.length === 0 && (
          <div className="flex flex-col items-center justify-center h-32 gap-3 text-[var(--color-muted)]">
            <Spinner />
            <p className="text-sm">Carregando sinais...</p>
          </div>
        )}

        {drawSignals.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-xs font-mono text-emerald-400 uppercase tracking-widest">
              ⚖ Estratégia 1 — Empate ({drawSignals.length})
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {drawSignals.map((s, i) => (
                <SignalCard key={s.signal_id} signal={s} isNew={i === 0} />
              ))}
            </div>
          </div>
        )}

        {goalsSignals.length > 0 && (
          <div className="flex flex-col gap-3">
            <p className="text-xs font-mono text-amber-400 uppercase tracking-widest">
              ⚡ Estratégia 3 — Over/Under Gols ({goalsSignals.length})
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
              {goalsSignals.map((s, i) => (
                <SignalCard key={s.signal_id} signal={s} isNew={i === 0} />
              ))}
            </div>
          </div>
        )}
      </section>

    </div>
  );
}