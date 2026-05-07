import { getRouteApi, useNavigate } from '@tanstack/react-router';
import { GitBranch, Star, AlertCircle, ArrowLeft } from 'lucide-react';
import { useRepoStore } from '../stores/useRepoStore';

const routeApi = getRouteApi('/repos/$owner/$name');

export default function RepoDetail() {
  const { owner, name } = routeApi.useParams();
  const navigate = useNavigate();
  const { repos } = useRepoStore();

  const repo = repos.find(
    (r) => r.owner === owner && r.name === name
  );

  if (!repo) {
    return (
      <div className="flex flex-col items-center justify-center py-12 text-gray-400">
        <AlertCircle size={48} className="mb-4" />
        <p>Repositorio no encontrado</p>
      </div>
    );
  }

  return (
    <div className="p-4">
      <div className="flex items-center gap-2 mb-4">
        <button
          onClick={() => window.history.back()}
          className="p-2 hover:bg-dark-700 rounded-lg"
        >
          <ArrowLeft size={20} />
        </button>
        <h2 className="text-xl font-semibold">{repo.name}</h2>
      </div>

      <div className="bg-dark-800 rounded-xl p-4 border border-dark-700 mb-4">
        <p className="text-sm text-gray-300 mb-2">{repo.description || 'Sin descripción'}</p>
        <div className="flex items-center gap-4 text-sm text-gray-400">
          <span className="flex items-center gap-1">
            <Star size={14} />
            {repo.stars}
          </span>
          <span className="flex items-center gap-1">
            <GitBranch size={14} />
            {repo.language || 'N/A'}
          </span>
        </div>
      </div>

      <button
        onClick={() => navigate({ to: '/tasks/new', search: { repoId: repo.github_id } })}
        className="block w-full bg-accent hover:bg-accent-hover text-white text-center py-3 rounded-xl font-medium"
      >
        Crear tarea para este repo
      </button>
    </div>
  );
}
