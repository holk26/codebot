import { create } from 'zustand';
import api from '../../../shared/utils/apiClient';

export interface Task {
  id: string;
  repository: any;
  prompt: string;
  status: string;
  plan: any;
  branch: string;
  pr_url: string;
  error_message: string;
  created_at: string;
  updated_at: string;
}

interface TaskState {
  tasks: Task[];
  currentTask: Task | null;
  loading: boolean;
  error: string | null;
  fetchTasks: () => Promise<void>;
  createTask: (repoId: string, prompt: string) => Promise<void>;
  approveTask: (taskId: string) => Promise<void>;
  getTask: (taskId: string) => Promise<void>;
}

export const useTaskStore = create<TaskState>((set) => ({
  tasks: [],
  currentTask: null,
  loading: false,
  error: null,

  fetchTasks: async () => {
    set({ loading: true, error: null });
    try {
      const response = await api.get('/tasks/');
      set({ tasks: response.data.results, loading: false });
    } catch (err) {
      set({ error: 'Failed to fetch tasks', loading: false });
    }
  },

  createTask: async (repoId: string, prompt: string) => {
    set({ loading: true, error: null });
    try {
      const response = await api.post('/tasks/', { repository: repoId, prompt });
      set((state) => ({
        tasks: [response.data, ...state.tasks],
        currentTask: response.data,
        loading: false,
      }));
    } catch (err) {
      set({ error: 'Failed to create task', loading: false });
    }
  },

  approveTask: async (taskId: string) => {
    try {
      await api.post(`/tasks/${taskId}/approve/`);
    } catch (err) {
      set({ error: 'Failed to approve task' });
    }
  },

  getTask: async (taskId: string) => {
    try {
      const response = await api.get(`/tasks/${taskId}/`);
      set({ currentTask: response.data });
    } catch (err) {
      set({ error: 'Failed to get task' });
    }
  },
}));
