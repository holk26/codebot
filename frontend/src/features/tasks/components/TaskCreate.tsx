import { useState } from 'react';
import { useNavigate } from '@tanstack/react-router';
import { Send, Loader2 } from 'lucide-react';
import { useTaskStore } from '../stores/useTaskStore';

export default function TaskCreate() {
  const navigate = useNavigate();
  const { createTask, loading } = useTaskStore();
  const [prompt, setPrompt] = useState('');
  const [repoId, setRepoId] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!prompt.trim() || !repoId) return;

    await createTask(repoId, prompt);
    navigate({ to: '/tasks' });
  };

  return (
    <div className="p-4">
      <h2 className="text-xl font-semibold mb-4">Nueva Tarea</h2>

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label className="block text-sm text-gray-400 mb-1">Repositorio</label>
          <input
            type="text"
            value={repoId}
            onChange={(e) => setRepoId(e.target.value)}
            placeholder="ID del repo"
            className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent"
          />
        </div>

        <div>
          <label className="block text-sm text-gray-400 mb-1">Prompt</label>
          <textarea
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder="Describe lo que necesitas..."
            rows={4}
            className="w-full bg-dark-800 border border-dark-700 rounded-lg px-4 py-3 text-white placeholder-gray-500 focus:outline-none focus:border-accent resize-none"
          />
        </div>

        <button
          type="submit"
          disabled={loading || !prompt.trim() || !repoId}
          className="w-full bg-accent hover:bg-accent-hover disabled:opacity-50 text-white font-medium py-3 rounded-lg flex items-center justify-center gap-2 transition-colors"
        >
          {loading ? (
            <>
              <Loader2 size={18} className="animate-spin" />
              Creando...
            </>
          ) : (
            <>
              <Send size={18} />
              Enviar a Kimi
            </>
          )}
        </button>
      </form>
    </div>
  );
}
