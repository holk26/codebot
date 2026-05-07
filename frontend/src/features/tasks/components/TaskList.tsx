import { useEffect } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Clock, CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useTaskStore } from '../stores/useTaskStore';

const statusConfig: Record<string, { icon: typeof CheckCircle; color: string; label: string }> = {
  pending: { icon: Clock, color: 'text-yellow-400', label: 'Pendiente' },
  analyzing: { icon: Loader2, color: 'text-blue-400', label: 'Analizando' },
  plan_ready: { icon: Clock, color: 'text-purple-400', label: 'Plan Listo' },
  approved: { icon: CheckCircle, color: 'text-green-400', label: 'Aprobado' },
  executing: { icon: Loader2, color: 'text-blue-400', label: 'Ejecutando' },
  completed: { icon: CheckCircle, color: 'text-green-400', label: 'Completado' },
  failed: { icon: XCircle, color: 'text-red-400', label: 'Fallido' },
};

export default function TaskList() {
  const { tasks, loading, fetchTasks } = useTaskStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchTasks();
  }, [fetchTasks]);

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Mis Tareas</h2>

      {loading && tasks.length === 0 && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        </div>
      )}

      <div className="space-y-3">
        {tasks.map((task) => {
          const config = statusConfig[task.status] || statusConfig.pending;
          const Icon = config.icon;

          return (
            <div
              key={task.id}
              onClick={() => navigate({ to: '/tasks/$taskId', params: { taskId: task.id } })}
              className="bg-dark-800 rounded-xl p-4 border border-dark-700 cursor-pointer active:scale-[0.98] transition-transform"
            >
              <div className="flex items-start justify-between">
                <div className="flex-1 min-w-0">
                  <p className="text-sm text-gray-300 truncate">{task.prompt}</p>
                  <p className="text-xs text-gray-500 mt-1">
                    {task.repository?.full_name}
                  </p>
                </div>
                <div className={`flex items-center gap-1 ${config.color}`}>
                  <Icon size={16} className={task.status === 'analyzing' || task.status === 'executing' ? 'animate-spin' : ''} />
                  <span className="text-xs">{config.label}</span>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
