import { create } from 'zustand';

interface AdminUser {
  id: string;
  email: string;
  role: 'admin' | 'dispatcher' | 'accountant';
  name: string;
}

interface AuthStore {
  user: AdminUser | null;
  token: string | null;
  isLoading: boolean;
  setUser: (user: AdminUser | null) => void;
  setToken: (token: string | null) => void;
  setLoading: (loading: boolean) => void;
  logout: () => void;
}

export const useAuthStore = create<AuthStore>((set) => ({
  user: null,
  token: null,
  isLoading: false,
  setUser: (user) => set({ user }),
  setToken: (token) => set({ token }),
  setLoading: (isLoading) => set({ isLoading }),
  logout: () => set({ user: null, token: null }),
}));
