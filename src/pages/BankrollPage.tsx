import { useState } from 'react';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';
import { useBankrollStore } from '../store/bankroll';
import { useSignalsStore }  from '../store/signals';
import { Card }    from '../components/ui/Card';
import { Button }  from '../components/ui/Button';
import { Input }   from '../components/ui/Input';
import { Badge }   from '../components/ui/Badge';
import { formatBRL, formatPct } from '../utils/format';
import { calcKellyAmount }      from '../utils/kelly';

export function BankrollPage() {
  const { balance, history, addEntry } = useBankrollStore();
  const signals = useSignalsStore(s => s.signals);

  const [inputVal, setInputVal] = useState(balance > 0 ? String(balance) : '');
  const [note,     setNote]     = useState('');

  function handleSave() {
    const val = parseFloat(inputVal.replace(',', '.'));
    if (isNaN(val) || val < 0) return;
    addEntry(val, note || 'Atualização manual');
    setNote('');
  }

  const chartData = [...history]
    .reverse()
    .slice(-20)
    .map(h => ({
      date:  new Date(h.date).toLocaleDateString('pt-BR', { day: '2-digit', month: '2-digit' }),
      saldo: h.balance,
    }));

  return (
    <div className="flex flex-col gap-6 max-w-3xl mx-auto">
      <h1 className="font-mono font-bold text-xl text-[var(--color-text)]">
        Gestão de Banca
      </h1>

      {/* Saldo atual */}
      <Card className="p-6 flex flex-col gap-4">
        <div className="flex items-end justify-between">
          <div>
            <p className="text-xs text-[var(--color-muted)] uppercase tracking-widest font-mono mb-1">
              Saldo atual
            </p>
            <p className="font-mono font-bold text-3xl text-emerald-400">
              {formatBRL(balance)}
            </p>
          </div>
          <Badge variant="neutral">{history.length} registros</Badge>
        </div>

        <div className="flex gap-3 items-end">
          <Input
            label="Novo saldo (R$)"
            type="number"
            placeholder="1000.00"
            value={inputVal}
            onChange={e => setInputVal(e.target.value)}
            className="flex-1"
          />
          <Input
            label="Nota"
            placeholder="ex: depósito, saque..."
            value={note}
            onChange={e => setNote(e.target.value)}
            className="flex-1"
          />
          <Button onClick={handleSave} className="mb-px">Salvar</Button>
        </div>
      </Card>

      {/* Gráfico de evolução */}
      {chartData.length > 1 && (
        <Card className="p-4 flex flex-col gap-3">
          <p className="text-xs font-mono text-[var(--color-muted)] uppercase tracking-widest">
            Evolução da banca
          </p>
          <ResponsiveContainer width="100%" height={160}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="bankGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%"  stopColor="#34d399" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#34d399" stopOpacity={0}   />
                </linearGradient>
              </defs>
              <XAxis
                dataKey="date"
                tick={{ fontSize: 10, fill: 'var(--color-muted)', fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tick={{ fontSize: 10, fill: 'var(--color-muted)', fontFamily: 'JetBrains Mono' }}
                axisLine={false}
                tickLine={false}
                tickFormatter={v => `R$${v}`}
              />
              <Tooltip
                contentStyle={{
                  background:   'var(--color-surface)',
                  border:       '1px solid var(--color-border)',
                  borderRadius: 8,
                  fontSize:     12,
                }}
                formatter={(v) => [v != null ? formatBRL(Number(v)) : '—', 'Saldo']}
              />
              <Area
                type="monotone"
                dataKey="saldo"
                stroke="#34d399"
                strokeWidth={2}
                fill="url(#bankGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        </Card>
      )}

      {/* Impacto Kelly */}
      {signals.length > 0 && balance > 0 && (
        <Card className="p-4 flex flex-col gap-3">
          <p className="text-xs font-mono text-[var(--color-muted)] uppercase tracking-widest">
            Impacto Kelly — sinais ativos
          </p>
          <div className="flex flex-col gap-2">
            {signals.slice(0, 8).map(s => {
              const kelly  = s.kelly.fractional_kelly;
              const amount = calcKellyAmount(balance, kelly);
              const isDraw = s.strategy === 'draw_confirmed_profile';
              const matchup = s.matchup.matchup_key.replace(/_vs_/g, ' × ').replace(/_/g, ' ');
              return (
                <div key={s.signal_id} className="flex items-center gap-3 text-sm">
                  <Badge variant={isDraw ? 'draw' : 'goals'}>
                    {isDraw ? 'EMT' : 'GOL'}
                  </Badge>
                  <span className="flex-1 text-[var(--color-text)] text-xs truncate">
                    {matchup}
                  </span>
                  <span className="font-mono text-xs text-[var(--color-muted)]">
                    {formatPct(kelly)}
                  </span>
                  <span className={`font-mono font-bold text-sm ${isDraw ? 'text-emerald-400' : 'text-amber-400'}`}>
                    {formatBRL(amount)}
                  </span>
                </div>
              );
            })}
          </div>
        </Card>
      )}
    </div>
  );
}