import { useState, useEffect, useCallback } from 'react';
import { getMatches, getMatchEvents }        from '../api/matches';
import { Card }    from '../components/ui/Card';
import { Button }  from '../components/ui/Button';
import { Input }   from '../components/ui/Input';
import { Badge }   from '../components/ui/Badge';
import { Spinner } from '../components/ui/Spinner';
import { formatDatetime } from '../utils/format';
import type { Match, MatchEvent, PaginatedMatches } from '../types';

export function MatchesPage() {
  const today                     = new Date().toISOString().split('T')[0];
  const [data,      setData]      = useState<PaginatedMatches | null>(null);
  const [page,      setPage]      = useState(1);
  const [loading,   setLoading]   = useState(false);
  const [dateFrom,  setDateFrom]  = useState(today);
  const [dateTo,    setDateTo]    = useState(today);
  const [selected,  setSelected]  = useState<Match | null>(null);
  const [events,    setEvents]    = useState<MatchEvent[]>([]);
  const [evLoading, setEvLoading] = useState(false);
  const [empty,     setEmpty]     = useState(false);

  const fetchMatches = useCallback(async () => {
    setLoading(true);
    setEmpty(false);
    try {
      const res = await getMatches({
        page,
        size: 20,
        date_from: dateFrom,
        date_to:   dateTo,
      });
      
      // API pode retornar array direto ou objeto paginado
      if (Array.isArray(res)) {
        if ((res as unknown[]).length === 0) {
          setEmpty(true);
          setData(null);
        } else {
          setData({
            items: res as unknown as Match[],
            total: (res as unknown[]).length,
            page:  1,
            size:  20,
            pages: 1,
          });
        }
      } else {
        if (res.items.length === 0) {
          setEmpty(true);
          setData(null);
        } else {
          setData(res);
        }
      }
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  }, [page, dateFrom, dateTo]);

  useEffect(() => { fetchMatches(); }, [fetchMatches]);

  async function handleSelectMatch(match: Match) {
    setSelected(match);
    setEvLoading(true);
    try {
      const ev = await getMatchEvents(match.id);
      setEvents(ev);
    } catch { setEvents([]); }
    finally { setEvLoading(false); }
  }

  return (
    <div className="flex flex-col gap-6 max-w-6xl mx-auto">
      <h1 className="font-mono font-bold text-xl text-[var(--color-text)]">
        Histórico de Partidas
      </h1>

      {/* Filtros */}
      <Card className="p-4 flex flex-wrap gap-3 items-end">
        <Input
          label="De"
          type="date"
          value={dateFrom}
          onChange={e => { setDateFrom(e.target.value); setPage(1); }}
          className="w-40"
        />
        <Input
          label="Até"
          type="date"
          value={dateTo}
          onChange={e => { setDateTo(e.target.value); setPage(1); }}
          className="w-40"
        />
        <Button
          variant="secondary"
          onClick={() => { setDateFrom(''); setDateTo(''); setPage(1); }}
        >
          Limpar
        </Button>
      </Card>

      <div className="flex gap-4">
        {/* Tabela */}
        <div className="flex-1 flex flex-col gap-3 min-w-0">
          {loading && (
            <div className="flex justify-center py-12">
              <Spinner />
            </div>
          )}

          {!loading && empty && (
            <div className="flex flex-col items-center justify-center h-48 gap-2 text-[var(--color-muted)]">
              <p className="text-sm">Nenhuma partida encontrada para este período.</p>
              <p className="text-xs">Tente selecionar outra data.</p>
            </div>
          )}

          {!loading && data && (
            <>
              <div className="overflow-x-auto rounded-lg border border-[var(--color-border)]">
                <table className="w-full text-sm">
                  <thead>
                    <tr className="border-b border-[var(--color-border)] bg-[var(--color-surface)]">
                      {['Data', 'Confronto', 'Placar', 'Status'].map(h => (
                        <th key={h} className="px-4 py-3 text-left text-[10px] font-mono uppercase tracking-widest text-[var(--color-muted)]">
                          {h}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody>
                    {data.items.map(match => (
                      <tr
                        key={match.id}
                        onClick={() => handleSelectMatch(match)}
                        className={`border-b border-[var(--color-border)] cursor-pointer transition-colors hover:bg-white/5 ${selected?.id === match.id ? 'bg-emerald-400/5' : ''}`}
                      >
                        <td className="px-4 py-3 font-mono text-xs text-[var(--color-muted)]">
                          {formatDatetime(match.match_datetime)}
                        </td>
                        <td className="px-4 py-3 font-medium text-[var(--color-text)]">
                          {match.home_player_name} × {match.away_player_name}
                        </td>
                        <td className="px-4 py-3 font-mono font-bold text-[var(--color-text)]">
                          {match.home_score !== null ? `${match.home_score}–${match.away_score}` : '—'}
                        </td>
                        <td className="px-4 py-3">
                          <Badge variant={match.home_score !== null ? 'neutral' : 'draw'}>
                            {match.home_score !== null ? 'FIN' : 'AGD'}
                          </Badge>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              {/* Paginação */}
              <div className="flex items-center justify-between text-xs text-[var(--color-muted)]">
                <span>
                  Página {data.page} de {data.pages} · {data.total} partidas
                </span>
                <div className="flex gap-2">
                  <Button variant="ghost" disabled={page <= 1}          onClick={() => setPage(p => p - 1)}>
                    ← Anterior
                  </Button>
                  <Button variant="ghost" disabled={page >= data.pages} onClick={() => setPage(p => p + 1)}>
                    Próxima →
                  </Button>
                </div>
              </div>
            </>
          )}
        </div>

        {/* Painel de eventos */}
        {selected && (
          <div className="w-72 flex-shrink-0">
            <Card className="p-4 flex flex-col gap-3 sticky top-0">
              <div>
                <p className="font-mono font-semibold text-sm text-[var(--color-text)]">
                  {selected.home_player_name} × {selected.away_player_name}
                </p>
                <p className="text-xs text-[var(--color-muted)]">
                  {formatDatetime(selected.match_datetime)}
                </p>
              </div>

              {evLoading && <Spinner className="w-4 h-4 mx-auto" />}

              {!evLoading && events.length === 0 && (
                <p className="text-xs text-[var(--color-muted)]">
                  Sem eventos registrados.
                </p>
              )}

              {!evLoading && events.map(ev => (
                <div key={ev.id} className="flex items-center gap-2 text-xs">
                  <span className="font-mono text-emerald-400 w-6 text-right">
                    {ev.minute}'
                  </span>
                  <span className="text-[var(--color-muted)]">{ev.event_type}</span>
                  <span className="text-[var(--color-text)] truncate">{ev.player_name}</span>
                  <Badge variant={ev.side === 'home' ? 'draw' : 'goals'} className="ml-auto shrink-0">
                    {ev.side}
                  </Badge>
                </div>
              ))}
            </Card>
          </div>
        )}
      </div>
    </div>
  );
}