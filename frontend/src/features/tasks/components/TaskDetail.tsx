import { useEffect } from 'react';
import { getRouteApi } from '@tanstack/react-router';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { useTaskStore } from '../stores/useTaskStore';
import { useLogStore } from '../../logs/stores/useLogStore';
import { useWebSocket } from '../../logs/hooks/useWebSocket';

const routeApi = getRouteApi('/tasks/$taskId');

export default function TaskDetail() {
  const { taskId } = routeApi.useParams();
  const { currentTask, getTask, approveTask } = useTaskStore();
  const { logs, connected } = useLogStore();

  useWebSocket(taskId);

  useEffect(() => {
    if (taskId) {
      getTask(taskId);
    }
  }, [taskId, getTask]);

  if (!currentTask) {
    return (
      <div className="flex justify-center py-8">
        <Loader2 size={24} className="animate-spin text-accent" />
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Tarea</h2>
        <div className={`w-2 h-2 rounded-full ${connected ? 'bg-green-400' : 'bg-red-400'}`} />
      </div>

      <div className="bg-dark-800 rounded-xl p-4 border border-dark-700 mb-4">
        <p className="text-sm text-gray-300">{currentTask.prompt}</p>
        <p className="text-xs text-gray-500 mt-2">Estado: {currentTask.status}</p>
      </div>

      {currentTask.status === 'plan_ready' && (
        <div className="flex gap-2 mb-4">
          <button
            onClick={() => taskId && approveTask(taskId)}
            className="flex-1 bg-accent hover:bg-accent-hover text-white py-2 rounded-lg flex items-center justify-center gap-2"
          >
            <CheckCircle size={16} />
            Aprobar
          </button>
          <button className="flex-1 bg-dark-700 hover:bg-dark-600 text-white py-2 rounded-lg flex items-center justify-center gap-2">
            <XCircle size={16} />
            Rechazar
          </button>
        </div>
      )}

      {/* Logs */}
      <div className="bg-dark-800 rounded-xl border border-dark-700 overflow-hidden">
        <div className="px-4 py-2 border-b border-dark-700">
          <h3 className="text-sm font-medium">Logs en tiempo real</h3>
        </div>
        <div className="p-4 space-y-2 max-h-96 overflow-y-auto">
          {logs.map((log) => (
            <div key={log.id} className="text-sm">
              <span className={`text-xs font-mono ${
                log.level === 'ERROR' ? 'text-red-400' :
                log.level === 'TOOL_CALL' ? 'text-blue-400' :
                log.level === 'THINKING' ? 'text-purple-400' :
                'text-gray-400'
              }`}>
                [{log.level}]
              </span>
              <span className="text-gray-300 ml-2">{log.message}</span>
            </div>
          ))}
          {logs.length === 0 && (
            <p className="text-sm text-gray-500 text-center py-4">Esperando logs...</p>
          )}
        </div>
      </div>
    </div>
  );
}
