import { create } from 'zustand';
import api from '../../../shared/utils/apiClient';

export interface Repository {
  github_id: number;
  owner: string;
  name: string;
  full_name: string;
  description: string;
  clone_url: string;
  default_branch: string;
  language: string;
  stars: number;
  private: boolean;
}

interface RepoState {
  repos: Repository[];
  loading: boolean;
  error: string | null;
  fetchRepos: () => Promise<void>;
  syncRepos: () => Promise<void>;
}

export const useRepoStore = create<RepoState>((set) => ({
  repos: [],
  loading: false,
  error: null,

  fetchRepos: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/repos/my_repos/');
      set({ repos: response.data, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch repos', loading: false });
    }
  },

  syncRepos: async () => {
    set({ loading: true, error: null });
    try {
      await api.post('/repos/sync/');
      const response = await api.get('/repos/');
      set({ repos: response.data.results, loading: false });
    } catch (err) {
      set({ error: 'Failed to sync repos', loading: false });
    }
  },
}));
