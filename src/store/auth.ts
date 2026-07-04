import { create } from 'zustand';

interface AuthState {
  token:    string | null;
  setToken: (token: string) => void;
  logout:   () => void;
}

export const useAuthStore = create<AuthState>((set) => ({
  token: localStorage.getItem('ifs_token'),

  setToken(token) {
    localStorage.setItem('ifs_token', token);
    set({ token });
  },

  logout() {
    localStorage.removeItem('ifs_token');
    set({ token: null });
  },
}));