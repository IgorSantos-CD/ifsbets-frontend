import { create } from 'zustand';
import type { Signal } from '../types';


interface SignalsState {
  signals:      Signal[];
  connected:    boolean;
  lastUpdated:  Date | null;
  addSignal:    (s: Signal) => void;
  setSignals:   (ss: Signal[]) => void;
  setConnected: (v: boolean) => void;
  clearSignals: () => void;
}

export const useSignalsStore = create<SignalsState>((set) => ({
  signals:     [],
  connected:   false,
  lastUpdated: null,

  addSignal(signal) {
    set((state) => ({
      signals:     [signal, ...state.signals.filter(s => s.signal_id !== signal.signal_id)],
      lastUpdated: new Date(),
    }));
  },

  setSignals(signals) {
    set({ signals, lastUpdated: new Date() });
  },

  setConnected(connected) {
    set({ connected });
  },

  clearSignals() {
    set({ signals: [] });
  },
}));