import { create } from 'zustand';

type Theme = 'dark' | 'light';

interface ThemeState {
  theme:       Theme;
  toggleTheme: () => void;
}

function applyTheme(theme: Theme) {
  const root = document.documentElement;
  if (theme === 'light') {
    root.classList.add('light');
    root.classList.remove('dark');
  } else {
    root.classList.add('dark');
    root.classList.remove('light');
  }
  localStorage.setItem('ifs_theme', theme);
}

const savedTheme = (localStorage.getItem('ifs_theme') as Theme) ?? 'dark';
applyTheme(savedTheme);

export const useThemeStore = create<ThemeState>((set, get) => ({
  theme: savedTheme,

  toggleTheme() {
    const next: Theme = get().theme === 'dark' ? 'light' : 'dark';
    applyTheme(next);
    set({ theme: next });
  },
}));