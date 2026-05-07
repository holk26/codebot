import { create } from 'zustand';
import api from '../../../shared/utils/apiClient';

export interface User {
  id: number;
  email: string;
  username: string;
  onboarding_completed: boolean;
  preferred_llm_provider: string;
  preferred_model: string;
}

interface AuthState {
  user: User | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  
  // Actions
  register: (data: RegisterData) => Promise<boolean>;
  login: (data: LoginData) => Promise<boolean>;
  logout: () => Promise<void>;
  fetchMe: () => Promise<void>;
  clearError: () => void;
}

interface RegisterData {
  email: string;
  username: string;
  password: string;
  password_confirm: string;
}

interface LoginData {
  email: string;
  password: string;
}

export const useAuthStore = create<AuthState>((set) => ({
  user: null,
  loading: false,
  error: null,
  isAuthenticated: false,

  register: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/register/', data);
      set({
        user: response.data.user,
        isAuthenticated: true,
        loading: false,
      });
      return true;
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || 'Error al registrar usuario',
        loading: false,
      });
      return false;
    }
  },

  login: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/auth/login/', data);
      set({
        user: response.data.user,
        isAuthenticated: true,
        loading: false,
      });
      return true;
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || 'Email o contraseña incorrectos',
        loading: false,
      });
      return false;
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout/');
    } catch {
      // Ignore logout errors
    }
    set({ user: null, isAuthenticated: false, error: null });
  },

  fetchMe: async () => {
    try {
      const response = await api.get('/auth/me/');
      set({
        user: response.data,
        isAuthenticated: true,
      });
    } catch {
      set({ user: null, isAuthenticated: false });
    }
  },

  clearError: () => set({ error: null }),
}));
