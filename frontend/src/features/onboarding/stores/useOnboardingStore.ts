import { create } from 'zustand';
import api from '../../../shared/utils/apiClient';

export interface OnboardingConfig {
  github_token: string;
  telegram_bot_token: string;
  telegram_allowed_users: string;
  moonshot_api_key: string;
  opencode_api_key: string;
  preferred_llm_provider: string;
  preferred_model: string;
}

interface OnboardingState {
  config: OnboardingConfig | null;
  loading: boolean;
  error: string | null;
  
  // Actions
  fetchConfig: () => Promise<void>;
  saveConfig: (data: Partial<OnboardingConfig>) => Promise<boolean>;
  clearError: () => void;
}

const defaultConfig: OnboardingConfig = {
  github_token: '',
  telegram_bot_token: '',
  telegram_allowed_users: '',
  moonshot_api_key: '',
  opencode_api_key: '',
  preferred_llm_provider: 'moonshot',
  preferred_model: 'kimi-k2.6',
};

export const useOnboardingStore = create<OnboardingState>((set) => ({
  config: null,
  loading: false,
  error: null,

  fetchConfig: async () => {
    try {
      const response = await api.get('/onboarding/');
      set({
        config: { ...defaultConfig, ...response.data.config },
      });
    } catch (err: any) {
      set({
        config: defaultConfig,
        error: err.response?.data?.detail || 'Error al cargar configuración',
      });
    }
  },

  saveConfig: async (data) => {
    set({ loading: true, error: null });
    try {
      const response = await api.put('/onboarding/', data);
      set({
        config: { ...defaultConfig, ...response.data.config },
        loading: false,
      });
      return true;
    } catch (err: any) {
      set({
        error: err.response?.data?.detail || 'Error al guardar configuración',
        loading: false,
      });
      return false;
    }
  },

  clearError: () => set({ error: null }),
}));
