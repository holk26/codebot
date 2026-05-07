import { useState, useEffect, useCallback } from 'react';
import { createTask, listTasks, getTask, approveTask, rejectTask } from '@/services/api';
import type { Task, CreateTaskPayload } from '@/services/api';

interface UseTasksReturn {
  tasks: Task[];
  currentTask: Task | null;
  loading: boolean;
  error: string | null;
  createNewTask: (payload: CreateTaskPayload) => Promise<Task>;
  loadTasks: () => Promise<void>;
  loadTask: (taskId: string) => Promise<void>;
  approveCurrentTask: () => Promise<void>;
  rejectCurrentTask: (feedback?: string) => Promise<void>;
  refreshTask: (taskId: string) => Promise<void>;
}

export function useTasks(pollInterval = 5000): UseTasksReturn {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [currentTask, setCurrentTask] = useState<Task | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadTasks = useCallback(async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await listTasks(50);
      setTasks(response.tasks);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load tasks');
    } finally {
      setLoading(false);
    }
  }, []);

  const loadTask = useCallback(async (taskId: string) => {
    try {
      setLoading(true);
      setError(null);
      const response = await getTask(taskId);
      setCurrentTask(response.task);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to load task');
    } finally {
      setLoading(false);
    }
  }, []);

  const createNewTask = useCallback(async (payload: CreateTaskPayload): Promise<Task> => {
    try {
      setLoading(true);
      setError(null);
      const response = await createTask(payload);
      setCurrentTask(response.task);
      // Refresh list
      await loadTasks();
      return response.task;
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Failed to create task';
      setError(msg);
      throw new Error(msg);
    } finally {
      setLoading(false);
    }
  }, [loadTasks]);

  const approveCurrentTask = useCallback(async () => {
    if (!currentTask) return;
    try {
      setLoading(true);
      setError(null);
      const response = await approveTask(currentTask.id);
      setCurrentTask(response.task);
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to approve task');
    } finally {
      setLoading(false);
    }
  }, [currentTask, loadTasks]);

  const rejectCurrentTask = useCallback(async (feedback?: string) => {
    if (!currentTask) return;
    try {
      setLoading(true);
      setError(null);
      const response = await rejectTask(currentTask.id, { feedback });
      setCurrentTask(response.task);
      await loadTasks();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to reject task');
    } finally {
      setLoading(false);
    }
  }, [currentTask, loadTasks]);

  const refreshTask = useCallback(async (taskId: string) => {
    try {
      const response = await getTask(taskId);
      setCurrentTask(response.task);
      // Also update in tasks list
      setTasks(prev => prev.map(t => t.id === taskId ? response.task : t));
    } catch (err) {
      console.error('Failed to refresh task:', err);
    }
  }, []);

  // Auto-poll for task status updates
  useEffect(() => {
    if (!currentTask) return;
    
    const shouldPoll = ['pending_analysis', 'analyzing', 'approved', 'executing'].includes(currentTask.status);
    if (!shouldPoll) return;

    const interval = setInterval(() => {
      refreshTask(currentTask.id);
    }, pollInterval);

    return () => clearInterval(interval);
  }, [currentTask, pollInterval, refreshTask]);

  return {
    tasks,
    currentTask,
    loading,
    error,
    createNewTask,
    loadTasks,
    loadTask,
    approveCurrentTask,
    rejectCurrentTask,
    refreshTask,
  };
}
