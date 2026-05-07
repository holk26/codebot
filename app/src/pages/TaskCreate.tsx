import { useState } from 'react';
// import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Send,
  Sparkles,
  Code2,
  GitBranch,
  Loader2,
  CheckCircle2,
  AlertCircle,
  ChevronRight,
  Terminal,
  FileCode,
  TestTube,
  Package,
  Lightbulb,
  PlusCircle,
} from 'lucide-react';
import Layout from '@/components/Layout';
import { useTasks } from '@/hooks/useTasks';
import type { TaskPlan } from '@/services/api';

/* ------------------------------------------------------------------ */
/*  Status Badge                                                        */
/* ------------------------------------------------------------------ */
function StatusBadge({ status }: { status: string }) {
  const configs: Record<string, { color: string; bg: string; label: string }> = {
    pending_analysis: { color: '#A78BFA', bg: 'rgba(167,139,250,0.15)', label: 'Pendiente' },
    analyzing: { color: '#38BDF8', bg: 'rgba(56,189,248,0.15)', label: 'Analizando...' },
    pending_approval: { color: '#FBBF24', bg: 'rgba(251,191,36,0.15)', label: 'Revisar Plan' },
    approved: { color: '#34D399', bg: 'rgba(52,211,153,0.15)', label: 'Aprobado' },
    executing: { color: '#38BDF8', bg: 'rgba(56,189,248,0.15)', label: 'Ejecutando...' },
    completed: { color: '#34D399', bg: 'rgba(52,211,153,0.15)', label: 'Completado' },
    failed: { color: '#F87171', bg: 'rgba(248,113,113,0.15)', label: 'Error' },
    rejected: { color: '#9CA3AF', bg: 'rgba(156,163,175,0.15)', label: 'Rechazado' },
  };
  const config = configs[status] || configs.pending_analysis;

  return (
    <span
      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium"
      style={{ color: config.color, backgroundColor: config.bg }}
    >
      <span className="w-1.5 h-1.5 rounded-full animate-pulse" style={{ backgroundColor: config.color }} />
      {config.label}
    </span>
  );
}

/* ------------------------------------------------------------------ */
/*  Plan Viewer                                                         */
/* ------------------------------------------------------------------ */
function PlanViewer({ plan }: { plan: TaskPlan }) {
  const [expandedStep, setExpandedStep] = useState<number | null>(0);

  return (
    <div className="space-y-3">
      {/* Overview */}
      <div
        className="rounded-xl p-4"
        style={{ backgroundColor: 'var(--bg-tertiary)', border: '1px solid var(--border-color)' }}
      >
        <div className="flex items-center gap-2 mb-2">
          <Lightbulb size={16} style={{ color: 'var(--accent)' }} />
          <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>Resumen</span>
        </div>
        <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>{plan.overview}</p>
      </div>

      {/* Steps */}
      <div className="space-y-2">
        <p className="text-xs font-medium uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>
          Pasos ({plan.steps.length})
        </p>
        {plan.steps.map((step, i) => (
          <motion.div
            key={step.step}
            className="rounded-xl overflow-hidden"
            style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: i * 0.1 }}
          >
            <button
              onClick={() => setExpandedStep(expandedStep === i ? null : i)}
              className="w-full flex items-center gap-3 px-4 py-3 text-left"
            >
              <div
                className="w-7 h-7 rounded-lg flex items-center justify-center shrink-0 text-xs font-bold"
                style={{ backgroundColor: 'var(--accent-glow)', color: 'var(--accent)' }}
              >
                {step.step}
              </div>
              <span className="text-sm font-medium flex-1" style={{ color: 'var(--text-primary)' }}>
                {step.title}
              </span>
              <ChevronRight
                size={16}
                style={{
                  color: 'var(--text-tertiary)',
                  transform: expandedStep === i ? 'rotate(90deg)' : 'rotate(0deg)',
                  transition: 'transform 0.2s',
                }}
              />
            </button>
            <AnimatePresence>
              {expandedStep === i && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  transition={{ duration: 0.2 }}
                  className="overflow-hidden"
                >
                  <div className="px-4 pb-4 space-y-3">
                    <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
                      {step.description}
                    </p>
                    {step.files.length > 0 && (
                      <div className="flex flex-wrap gap-1.5">
                        {step.files.map((file) => (
                          <span
                            key={file}
                            className="inline-flex items-center gap-1 px-2 py-1 rounded-md text-xs font-mono"
                            style={{ backgroundColor: 'var(--bg-tertiary)', color: 'var(--terminal-cyan)' }}
                          >
                            <FileCode size={10} />
                            {file}
                          </span>
                        ))}
                      </div>
                    )}
                  </div>
                </motion.div>
              )}
            </AnimatePresence>
          </motion.div>
        ))}
      </div>

      {/* Dependencies */}
      {plan.dependencies.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>Deps:</span>
          {plan.dependencies.map((dep) => (
            <span
              key={dep}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs"
              style={{ backgroundColor: 'rgba(251,191,36,0.1)', color: 'var(--terminal-amber)' }}
            >
              <Package size={10} />
              {dep}
            </span>
          ))}
        </div>
      )}

      {/* Tests */}
      {plan.tests.length > 0 && (
        <div className="flex flex-wrap gap-2">
          <span className="text-xs font-medium" style={{ color: 'var(--text-tertiary)' }}>Tests:</span>
          {plan.tests.map((test) => (
            <span
              key={test}
              className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md text-xs"
              style={{ backgroundColor: 'rgba(52,211,153,0.1)', color: 'var(--terminal-green)' }}
            >
              <TestTube size={10} />
              {test}
            </span>
          ))}
        </div>
      )}

      {/* Notes */}
      {plan.notes.length > 0 && (
        <div className="rounded-lg p-3 space-y-1" style={{ backgroundColor: 'rgba(251,191,36,0.05)' }}>
          {plan.notes.map((note, i) => (
            <p key={i} className="text-xs flex items-start gap-1.5" style={{ color: 'var(--terminal-amber)' }}>
              <AlertCircle size={12} className="shrink-0 mt-0.5" />
              {note}
            </p>
          ))}
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/*  Main Page                                                           */
/* ------------------------------------------------------------------ */
export default function TaskCreate() {
  // const navigate = useNavigate();
  const { currentTask, loading, error, createNewTask, approveCurrentTask, rejectCurrentTask } = useTasks(3000);
  const [prompt, setPrompt] = useState('');
  const [repo, setRepo] = useState('');
  const [feedback, setFeedback] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim()) return;

    try {
      await createNewTask({
        prompt: prompt.trim(),
        repo: repo.trim() || undefined,
      });
      setPrompt('');
      setRepo('');
    } catch {
      // Error handled by hook
    }
  };

  const handleApprove = async () => {
    if (!currentTask) return;
    await approveCurrentTask();
  };

  const handleReject = async () => {
    if (!currentTask) return;
    await rejectCurrentTask(feedback || undefined);
    setFeedback('');
  };

  const isAnalyzing = currentTask?.status === 'pending_analysis' || currentTask?.status === 'analyzing';
  const needsApproval = currentTask?.status === 'pending_approval';
  const isExecuting = currentTask?.status === 'approved' || currentTask?.status === 'executing';
  const isDone = currentTask?.status === 'completed' || currentTask?.status === 'failed' || currentTask?.status === 'rejected';

  return (
    <Layout pageTitle="Nueva Tarea">
      <div className="pb-4 px-4 pt-4">
        {/* Header */}
        <motion.div
          className="mb-6"
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
        >
          <div className="flex items-center gap-2 mb-2">
            <Sparkles size={20} style={{ color: 'var(--accent)' }} />
            <h2 className="text-xl font-display font-semibold" style={{ color: 'var(--text-primary)' }}>
              Nueva Tarea de Código
            </h2>
          </div>
          <p className="text-sm" style={{ color: 'var(--text-secondary)' }}>
            Describe lo que necesitas y NanoCode creará un plan. Luego KimiCode lo ejecutará.
          </p>
        </motion.div>

        {/* Input Form */}
        {!currentTask && (
          <motion.form
            onSubmit={handleSubmit}
            className="space-y-4"
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
          >
            {/* Prompt Input */}
            <div
              className="rounded-2xl overflow-hidden"
              style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
            >
              <textarea
                value={prompt}
                onChange={(e) => setPrompt(e.target.value)}
                placeholder="Ej: Crea una API REST con FastAPI que gestione usuarios con JWT auth, incluye tests con pytest..."
                className="w-full bg-transparent px-4 pt-4 pb-2 text-sm resize-none outline-none"
                style={{ color: 'var(--text-primary)', minHeight: '120px' }}
                disabled={loading}
              />
              <div className="flex items-center justify-between px-3 pb-3">
                <div className="flex items-center gap-2">
                  <Code2 size={14} style={{ color: 'var(--text-tertiary)' }} />
                  <span className="text-xs" style={{ color: 'var(--text-tertiary)' }}>
                    {prompt.length} chars
                  </span>
                </div>
                <button
                  type="submit"
                  disabled={loading || !prompt.trim()}
                  className="flex items-center gap-2 px-4 py-2 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--accent)',
                    color: '#fff',
                  }}
                >
                  {loading ? (
                    <>
                      <Loader2 size={16} className="animate-spin" />
                      Enviando...
                    </>
                  ) : (
                    <>
                      <Send size={16} />
                      Enviar a NanoCode
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Repo Input (optional) */}
            <div className="flex items-center gap-2">
              <GitBranch size={14} style={{ color: 'var(--text-tertiary)' }} />
              <input
                type="text"
                value={repo}
                onChange={(e) => setRepo(e.target.value)}
                placeholder="owner/repo (opcional, usa el default si no especificas)"
                className="flex-1 bg-transparent text-xs outline-none"
                style={{ color: 'var(--text-secondary)' }}
                disabled={loading}
              />
            </div>
          </motion.form>
        )}

        {/* Error */}
        {error && (
          <motion.div
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-4 flex items-center gap-2 rounded-xl px-4 py-3"
            style={{ backgroundColor: 'rgba(248,113,113,0.1)', border: '1px solid rgba(248,113,113,0.3)' }}
          >
            <AlertCircle size={16} style={{ color: 'var(--terminal-red)' }} />
            <span className="text-sm" style={{ color: 'var(--terminal-red)' }}>{error}</span>
          </motion.div>
        )}

        {/* Task Status */}
        <AnimatePresence mode="wait">
          {currentTask && (
            <motion.div
              key={currentTask.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="mt-6 space-y-4"
            >
              {/* Task Header */}
              <div
                className="rounded-xl p-4"
                style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <div className="flex-1 min-w-0">
                    <h3 className="text-sm font-medium truncate" style={{ color: 'var(--text-primary)' }}>
                      {currentTask.title}
                    </h3>
                    <p className="text-xs mt-0.5" style={{ color: 'var(--text-tertiary)' }}>
                      ID: {currentTask.id} · Repo: {currentTask.repo}
                    </p>
                  </div>
                  <StatusBadge status={currentTask.status} />
                </div>

                {/* Progress Steps */}
                <div className="flex items-center gap-1 mt-3">
                  {[
                    { label: 'Análisis', active: !['pending_analysis'].includes(currentTask.status), current: ['analyzing', 'pending_approval'].includes(currentTask.status) },
                    { label: 'Aprobación', active: ['pending_approval', 'approved', 'executing', 'completed', 'failed'].includes(currentTask.status), current: currentTask.status === 'pending_approval' },
                    { label: 'Ejecución', active: ['executing', 'completed', 'failed'].includes(currentTask.status), current: currentTask.status === 'executing' },
                    { label: 'Listo', active: ['completed', 'failed'].includes(currentTask.status), current: ['completed', 'failed'].includes(currentTask.status) },
                  ].map((step, i) => (
                    <div key={step.label} className="flex items-center gap-1 flex-1">
                      <div
                        className="h-1.5 rounded-full flex-1 transition-all duration-500"
                        style={{
                          backgroundColor: step.active
                            ? step.current ? 'var(--accent)' : 'var(--terminal-green)'
                            : 'var(--border-color)',
                        }}
                      />
                      {i < 3 && (
                        <span className="text-[9px] font-medium" style={{ color: step.active ? 'var(--text-secondary)' : 'var(--text-tertiary)' }}>
                          {step.label}
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              </div>

              {/* Analyzing State */}
              {isAnalyzing && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-3 py-8"
                >
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-full animate-pulse-ring absolute"
                      style={{ backgroundColor: 'var(--accent)' }}
                    />
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center relative"
                      style={{ backgroundColor: 'var(--accent-glow)' }}
                    >
                      <Sparkles size={24} style={{ color: 'var(--accent)', animationDuration: '3s' }} className="animate-spin" />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      NanoCode está analizando...
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Creando un plan detallado para tu tarea
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Plan Ready - Needs Approval */}
              {needsApproval && currentTask.plan && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div
                    className="rounded-xl p-4"
                    style={{ backgroundColor: 'rgba(167,139,250,0.05)', border: '1px solid var(--accent)' }}
                  >
                    <div className="flex items-center gap-2 mb-2">
                      <CheckCircle2 size={18} style={{ color: 'var(--accent)' }} />
                      <span className="text-sm font-medium" style={{ color: 'var(--accent)' }}>
                        ¡Plan listo! Revisa y aprueba
                      </span>
                    </div>
                    <p className="text-xs" style={{ color: 'var(--text-secondary)' }}>
                      NanoCode ha creado un plan detallado. Revísalo y aprueba para que KimiCode lo ejecute.
                    </p>
                  </div>

                  {/* Analysis Summary */}
                  {currentTask.analysis && (
                    <div className="grid grid-cols-2 gap-2">
                      <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                        <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>Tipo</p>
                        <p className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>{currentTask.analysis.task_type}</p>
                      </div>
                      <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                        <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>Complejidad</p>
                        <p className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>{currentTask.analysis.complexity}</p>
                      </div>
                      <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                        <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>Esfuerzo</p>
                        <p className="text-sm font-medium capitalize" style={{ color: 'var(--text-primary)' }}>{currentTask.analysis.estimated_effort}</p>
                      </div>
                      <div className="rounded-lg p-3" style={{ backgroundColor: 'var(--bg-secondary)', border: '1px solid var(--border-color)' }}>
                        <p className="text-[10px] uppercase tracking-wide" style={{ color: 'var(--text-tertiary)' }}>Confianza</p>
                        <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>{Math.round(currentTask.analysis.confidence * 100)}%</p>
                      </div>
                    </div>
                  )}

                  {/* Plan Details */}
                  <PlanViewer plan={currentTask.plan} />

                  {/* Action Buttons */}
                  <div className="space-y-3 pt-2">
                    <button
                      onClick={handleApprove}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
                      style={{
                        backgroundColor: 'var(--accent)',
                        color: '#fff',
                      }}
                    >
                      {loading ? (
                        <Loader2 size={18} className="animate-spin" />
                      ) : (
                        <>
                          <CheckCircle2 size={18} />
                          Aprobar y Ejecutar con KimiCode
                        </>
                      )}
                    </button>

                    <div className="space-y-2">
                      <textarea
                        value={feedback}
                        onChange={(e) => setFeedback(e.target.value)}
                        placeholder="¿Quieres cambiar algo? Escribe tu feedback aquí..."
                        className="w-full bg-transparent px-3 py-2 rounded-xl text-sm resize-none outline-none"
                        style={{
                          color: 'var(--text-primary)',
                          backgroundColor: 'var(--bg-tertiary)',
                          border: '1px solid var(--border-color)',
                          minHeight: '60px',
                        }}
                      />
                      <button
                        onClick={handleReject}
                        disabled={loading}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-sm font-medium transition-all duration-200 disabled:opacity-50"
                        style={{
                          backgroundColor: 'transparent',
                          color: 'var(--terminal-red)',
                          border: '1px solid var(--border-color)',
                        }}
                      >
                        <AlertCircle size={16} />
                        Rechazar y Pedir Cambios
                      </button>
                    </div>
                  </div>
                </motion.div>
              )}

              {/* Executing */}
              {isExecuting && (
                <motion.div
                  initial={{ opacity: 0 }}
                  animate={{ opacity: 1 }}
                  className="flex flex-col items-center gap-3 py-8"
                >
                  <div className="relative">
                    <div
                      className="w-12 h-12 rounded-full animate-pulse-ring absolute"
                      style={{ backgroundColor: 'var(--terminal-cyan)' }}
                    />
                    <div
                      className="w-12 h-12 rounded-full flex items-center justify-center relative"
                      style={{ backgroundColor: 'rgba(56,189,248,0.15)' }}
                    >
                      <Terminal size={24} style={{ color: 'var(--terminal-cyan)' }} />
                    </div>
                  </div>
                  <div className="text-center">
                    <p className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                      KimiCode está ejecutando el plan...
                    </p>
                    <p className="text-xs mt-1" style={{ color: 'var(--text-secondary)' }}>
                      Esto puede tomar varios minutos
                    </p>
                  </div>
                </motion.div>
              )}

              {/* Completed / Failed */}
              {isDone && (
                <motion.div
                  initial={{ opacity: 0, y: 16 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4"
                >
                  <div
                    className="rounded-xl p-4"
                    style={{
                      backgroundColor: currentTask.status === 'completed' ? 'rgba(52,211,153,0.05)' : 'rgba(248,113,113,0.05)',
                      border: `1px solid ${currentTask.status === 'completed' ? 'var(--terminal-green)' : 'var(--terminal-red)'}`,
                    }}
                  >
                    <div className="flex items-center gap-2">
                      {currentTask.status === 'completed' ? (
                        <CheckCircle2 size={20} style={{ color: 'var(--terminal-green)' }} />
                      ) : (
                        <AlertCircle size={20} style={{ color: 'var(--terminal-red)' }} />
                      )}
                      <span className="text-sm font-medium" style={{ color: 'var(--text-primary)' }}>
                        {currentTask.status === 'completed' ? '¡Tarea completada!' : 'La tarea falló'}
                      </span>
                    </div>
                    {currentTask.result && (
                      <p className="text-xs mt-2" style={{ color: 'var(--text-secondary)' }}>
                        {currentTask.result}
                      </p>
                    )}
                    {currentTask.error && (
                      <p className="text-xs mt-2" style={{ color: 'var(--terminal-red)' }}>
                        {currentTask.error}
                      </p>
                    )}
                  </div>

                  {currentTask.pr_url && (
                    <a
                      href={currentTask.pr_url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium"
                      style={{
                        backgroundColor: 'var(--bg-secondary)',
                        color: 'var(--accent)',
                        border: '1px solid var(--accent)',
                      }}
                    >
                      <GitBranch size={18} />
                      Ver Pull Request en GitHub
                    </a>
                  )}

                  <button
                    onClick={() => {
                      window.location.reload();
                    }}
                    className="w-full flex items-center justify-center gap-2 px-4 py-3 rounded-xl text-sm font-medium"
                    style={{
                      backgroundColor: 'var(--accent)',
                      color: '#fff',
                    }}
                  >
                    <PlusCircle size={18} />
                    Crear Nueva Tarea
                  </button>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </Layout>
  );
}
