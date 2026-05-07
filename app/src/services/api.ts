/* ------------------------------------------------------------------ */
/*  Dashboard API client                                              */
/*  Communicates with nanobot-orchestrator /api/dashboard endpoints   */
/* ------------------------------------------------------------------ */

const API_BASE = import.meta.env.VITE_API_BASE_URL || '';

async function fetchJson<T>(path: string, options?: RequestInit): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    headers: { 'Content-Type': 'application/json' },
    ...options,
  });
  if (!res.ok) {
    const err = await res.text();
    throw new Error(err || `HTTP ${res.status}`);
  }
  return res.json() as Promise<T>;
}

/* ---- Health ---- */
export interface HealthResponse {
  status: string;
  services: {
    nanobot: { status: string; uptime: string; uptime_seconds: number };
    opencode: { status: string };
    redis: { status: string };
  };
  timestamp: string;
}

export function getHealth() {
  return fetchJson<HealthResponse>('/api/dashboard/health');
}

/* ---- Stats ---- */
export interface StatsResponse {
  memory: {
    total: number;
    used: number;
    available: number;
    percent: number;
    total_gb: number;
    used_gb: number;
  };
  queue: { pending: number };
  processes: { pid: number; cpu_percent: number; memory_mb: number };
  config: {
    provider: string;
    model: string;
    repo: string;
    logLevel: string;
  };
  version: string;
}

export function getStats() {
  return fetchJson<StatsResponse>('/api/dashboard/stats');
}

/* ---- Logs ---- */
export interface LogEntry {
  id: number;
  timestamp: string;
  level: string;
  process: string;
  message: string;
  stackTrace?: string;
}

export interface LogsResponse {
  logs: LogEntry[];
  total: number;
  limit: number;
  offset: number;
}

export function getLogs(params?: { level?: string; process?: string; limit?: number; offset?: number }) {
  const search = new URLSearchParams();
  if (params?.level) search.set('level', params.level);
  if (params?.process) search.set('process', params.process);
  if (params?.limit) search.set('limit', String(params.limit));
  if (params?.offset) search.set('offset', String(params.offset));
  return fetchJson<LogsResponse>(`/api/dashboard/logs?${search.toString()}`);
}

/* ---- Legacy Tasks (Queue) ---- */
export interface TasksResponse {
  pending: number;
  recent: unknown[];
}

export function getTasks() {
  return fetchJson<TasksResponse>('/api/dashboard/tasks');
}

export function triggerTask(payload: { repo?: string; issue_number: number; issue_title?: string; issue_body?: string }) {
  return fetchJson<{ status: string; message: string }>('/api/dashboard/tasks/trigger', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

/* ========================================================================== */
/*  GENERIC TASKS API (Mobile-first coding tasks)                             */
/* ========================================================================== */

export interface TaskPlan {
  overview: string;
  steps: {
    step: number;
    title: string;
    description: string;
    files: string[];
  }[];
  dependencies: string[];
  tests: string[];
  notes: string[];
}

export interface TaskAnalysis {
  summary: string;
  task_type: string;
  complexity: string;
  plan: TaskPlan;
  estimated_effort: string;
  confidence: number;
  reasoning: string;
}

export interface Task {
  id: string;
  title: string;
  prompt: string;
  repo: string;
  status: 'pending_analysis' | 'analyzing' | 'pending_approval' | 'approved' | 'executing' | 'completed' | 'failed' | 'rejected';
  plan: TaskPlan | null;
  analysis: TaskAnalysis | null;
  result: string | null;
  pr_url: string | null;
  branch_name: string | null;
  error: string | null;
  created_at: string;
  updated_at: string;
}

export interface CreateTaskPayload {
  prompt: string;
  repo?: string;
  title?: string;
}

export interface CreateTaskResponse {
  status: string;
  task: Task;
}

export interface ListTasksResponse {
  tasks: Task[];
}

export interface GetTaskResponse {
  task: Task;
}

export interface ApproveTaskResponse {
  status: string;
  task: Task;
}

export interface RejectTaskPayload {
  feedback?: string;
}

export interface RejectTaskResponse {
  status: string;
  task: Task;
}

export function createTask(payload: CreateTaskPayload) {
  return fetchJson<CreateTaskResponse>('/api/dashboard/tasks/create', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export function listTasks(limit?: number) {
  const search = limit ? `?limit=${limit}` : '';
  return fetchJson<ListTasksResponse>(`/api/dashboard/tasks/list${search}`);
}

export function getTask(taskId: string) {
  return fetchJson<GetTaskResponse>(`/api/dashboard/tasks/${taskId}`);
}

export function approveTask(taskId: string) {
  return fetchJson<ApproveTaskResponse>(`/api/dashboard/tasks/${taskId}/approve`, {
    method: 'POST',
  });
}

export function rejectTask(taskId: string, payload?: RejectTaskPayload) {
  return fetchJson<RejectTaskResponse>(`/api/dashboard/tasks/${taskId}/reject`, {
    method: 'POST',
    body: JSON.stringify(payload || {}),
  });
}
