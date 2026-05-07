import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import {
  ListTodo,
  Clock,
  GitBranch,
  ChevronRight,
  Loader2,
  AlertCircle,
  CheckCircle2,
  Sparkles,
  Terminal,
  XCircle,
  PauseCircle,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useTasks } from '@/hooks/useTasks';
import type { Task } from '@/services/api';

/* ------------------------------------------------------------------ */
/*  Status Config                                                       */
/* ------------------------------------------------------------------ */
const STATUS_CONFIG: Record<string, { icon: typeof CheckCircle2; color: string; bg: string; label: string }> = {
  pending_analysis: { icon: Sparkles, color: '#A78BFA', bg: 'rgba(167,139,250,0.1)', label: 'Pendiente' },
  analyzing: { icon: Loader2, color: '#38BDF8', bg: 'rgba(56,189,248,0.1)', label: 'Analizando' },
  pending_approval: { icon: PauseCircle, color: '#FBBF24', bg: 'rgba(251,191,36,0.1)', label: 'Revisar' },
  approved: { icon: CheckCircle2, color: '#34D399', bg: 'rgba(52,211,153,0.1)', label: 'Aprobado' },
  executing: { icon: Terminal, color: '#38BDF8', bg: 'rgba(56,189,248,0.1)', label: 'Ejecutando' },
  completed: { icon: CheckCircle2, color: '#34D399', bg: 'rgba(52,211,153,0.1)', label: 'Completado' },
  failed: { icon: XCircle, color: '#F87171', bg: 'rgba(248,113,113,0.1)', label: 'Error' },
  rejected: { icon: XCircle, color: '#9CA3AF', bg: 'rgba(156,163,175,0.1)', label: 'Rechazado' },
};

function TaskCard({ task, index }: { task: Task; index: number }) {
  const navigate = useNavigate();
  const config = STATUS_CONFIG[task.status] || STATUS_CONFIG.pending_analysis;
  const Icon = config.icon;
  const isSpinning = task.status === 'analyzing' || task.status === 'executing';

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleDateString('es-ES', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: index * 0.05 }}
      onClick={() => navigate(`/tasks/${task.id}`)}
      className="rounded-xl p-4 cursor-pointer transition-all duration-200 active:scale-[0.98]"
      style={{
        backgroundColor: 'var(--bg-secondary)',
        border: '1px solid var(--border-color)',
      }}
      whileHover={{ borderColor: 'var(--accent)' }}
    >
      <div className="flex items-start gap-3">
        {/* Status Icon */}
        <div
          className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
          style={{ backgroundColor: config.bg }}
        >
          <Icon size={18} style={{ color: config.color }} className={isSpinning ? 'animate-spin' : ''} />
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-center justify-between gap-2">
            <h3 className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
              {task.title}
            </h3>
            <ChevronRight size={16} style={{ color: 'var(--text-tertiary)' }} />
          </div>

          <div className="flex items-center gap-3 mt-1.5">
            <span
              className="text-[10px] font-medium px-2 py-0.5 rounded-full"
              style={{ color: config.color, backgroundColor: config.bg }}
            >
              {config.label}
            </span>
            <span className="text-[10px] flex items-center gap-1" style={{ color: 'var(--text-tertiary)' }}>
              <Clock size={10} />
              {formatDate(task.created_at)}
            </span>
          </div>

          {task.pr_url && (
            <div className="flex items-center gap-1.5 mt-2">
              <GitBranch size={12} style={{ color: 'var(--accent)' }} />
              <span className="text-xs truncate" style={{ color: 'var(--accent)' }}>
                PR disponible
              </span>
            </div>
          )}

          {task.error && (
            <div className="flex items-center gap-1.5 mt-2">
              <AlertCircle size={12} style={{ color: 'var(--terminal-red)' }} />
              <span className="text-xs truncate" style={{ color: 'var(--terminal-red)' }}>
                {task.error}
              </span>
            </div>
          )}
        </div>
      </div>
    </motion.div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                           */
/* ------------------------------------------------------------------ */
export default function TaskList() {
  const { tasks, loading, error, loadTasks } = useTasks();

  useEffect(() => {
    loadTasks();
  }, [loadTasks]);

  const grouped = {
    active: tasks.filter(t => ['pending_analysis', 'analyzing', 'pending_approval', 'approved', 'executing'].includes(t.status)),
    completed: tasks.filter(t => ['completed'].includes(t.status)),
    failed: tasks.filter(t => ['failed', 'rejected'].includes(t.status)),
  };

  return (
    <Layout pageTitle="Mis Tareas">
      <div className="pb-4 px-4 pt-4">
        {/* Header */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <ListTodo size={20} style={{ color: 'var(--accent)' }} />
            <h2 className="text-xl font-display font-semibold" style={{ color: 'var(--text-primary)' }}>
              Mis Tareas
            </h2>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            {tasks.length} tarea{tasks.length !== 1 ? 's' : ''} en total
          </p>
        </motion.div>

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="mb-4 flex items-center gap-2 rounded-xl px-4 py-3"
            style={{ backgroundColor: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)' }}
          >
            <AlertCircle size={16} style={{ color: 'var(--terminal-red)' }} />
            <span className="text-sm" style={{ color: 'var(--terminal-red)' }}>{error}</span>
          </motion.div>
        )}

        {/* Loading */}
        {loading && tasks.length === 0 && (
          <div className="flex flex-col items-center gap-3 py-12">
            <Loader2 size={24} style={{ color: 'var(--accent)' }} className="animate-spin" />
            <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>Cargando tareas...</p>
          </div>
        )}

        {/* Active Tasks */}
        {grouped.active.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: 'var(--text-tertiary)' }}>
              En Progreso ({grouped.active.length})
            </h3>
            <div className="space-y-3">
              {grouped.active.map((task, i) => (
                <TaskCard key={task.id} task={task} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Completed Tasks */}
        {grouped.completed.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: 'var(--text-tertiary)' }}>
              Completadas ({grouped.completed.length})
            </h3>
            <div className="space-y-3">
              {grouped.completed.map((task, i) => (
                <TaskCard key={task.id} task={task} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Failed Tasks */}
        {grouped.failed.length > 0 && (
          <div className="mb-6">
            <h3 className="text-xs font-medium uppercase tracking-wide mb-3" style={{ color: 'var(--text-tertiary)' }}>
              Fallidas ({grouped.failed.length})
            </h3>
            <div className="space-y-3">
              {grouped.failed.map((task, i) => (
                <TaskCard key={task.id} task={task} index={i} />
              ))}
            </div>
          </div>
        )}

        {/* Empty State */}
        {!loading && tasks.length === 0 && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="flex flex-col items-center gap-4 py-16"
          >
            <div
              className="w-16 h-16 rounded-2xl flex items-center justify-center"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
            >
              <ListTodo size={28} style={{ color: 'var(--text-tertiary)' }} />
            </div>
            <div className="text-center">
              <p className="text-sm font-medium" style={{ color: 'var(--text-secondary)' }}>
                No hay tareas aún
              </p>
              <p className="text-xs mt-1" style={{ color: 'var(--text-tertiary)' }}>
                Crea tu primera tarea desde el botón "Nueva"
              </p>
            </div>
          </motion.div>
        )}
      </div>
    </Layout>
  );
}
