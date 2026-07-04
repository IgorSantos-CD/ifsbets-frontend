import { create } from 'zustand';
import type { Signal } from '../types';

function getTodayKey(): string {
  return new Date().toISOString().split('T')[0];
}

/** Chave única por confronto+horário — ignora signal_id que muda a cada ciclo */
function matchKey(signal: Signal): string {
  return `${signal.matchup.matchup_key}__${signal.match_datetime}`;
}

function loadFromSession(): Signal[] {
  try {
    const raw = sessionStorage.getItem('ifs_live_signals');
    if (!raw) return [];
    const { date, signals } = JSON.parse(raw);
    if (date !== getTodayKey()) {
      sessionStorage.removeItem('ifs_live_signals');
      return [];
    }
    return signals;
  } catch { return []; }
}

function persist(signals: Signal[]) {
  sessionStorage.setItem('ifs_live_signals', JSON.stringify({
    date:    getTodayKey(),
    signals,
  }));
}

interface LiveSignalsState {
  signals:   Signal[];
  addSignal: (s: Signal) => void;
  clear:     () => void;
}

export const useLiveSignalsStore = create<LiveSignalsState>((set) => ({
  signals: loadFromSession(),

  addSignal(signal) {
    if (!signal.match_datetime) return;

    const key = matchKey(signal);

    set((state) => {
      const existing = state.signals.findIndex(s => matchKey(s) === key);

      let updated: Signal[];

      if (existing >= 0) {
        // Atualiza o sinal existente com dados mais recentes (minutes_until_start novo)
        updated = [...state.signals];
        updated[existing] = signal;
      } else {
        // Novo confronto — adiciona no topo
        updated = [signal, ...state.signals];
      }

      persist(updated);
      return { signals: updated };
    });
  },

  clear() {
    sessionStorage.removeItem('ifs_live_signals');
    set({ signals: [] });
  },
}));