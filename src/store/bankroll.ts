import { create } from 'zustand';

interface BankrollEntry {
  date:    string;
  balance: number;
  note:    string;
}

interface BankrollState {
  balance:    number;
  history:    BankrollEntry[];
  setBalance: (v: number) => void;
  addEntry:   (balance: number, note: string) => void;
}

function loadState() {
  try {
    const raw = localStorage.getItem('ifs_bankroll');
    return raw ? JSON.parse(raw) : null;
  } catch { return null; }
}

function persist(state: Partial<BankrollState>) {
  localStorage.setItem('ifs_bankroll', JSON.stringify(state));
}

const saved = loadState();

export const useBankrollStore = create<BankrollState>((set, get) => ({
  balance: saved?.balance ?? 0,
  history: saved?.history ?? [],

  setBalance(balance) {
    set({ balance });
    persist({ balance, history: get().history });
  },

  addEntry(balance, note) {
    const entry: BankrollEntry = { date: new Date().toISOString(), balance, note };
    const history = [entry, ...get().history].slice(0, 50);
    set({ balance, history });
    persist({ balance, history });
  },
}));