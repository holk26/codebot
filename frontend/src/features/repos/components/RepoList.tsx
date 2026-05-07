import { useEffect } from 'react';
import { RefreshCw } from 'lucide-react';
import { useNavigate } from '@tanstack/react-router';
import { useRepoStore } from '../stores/useRepoStore';
import RepoCard from './RepoCard';

export default function RepoList() {
  const { repos, loading, fetchRepos } = useRepoStore();
  const navigate = useNavigate();

  useEffect(() => {
    fetchRepos();
  }, [fetchRepos]);

  return (
    <div className="p-4">
      <div className="flex items-center justify-between mb-4">
        <h2 className="text-xl font-semibold">Mis Repositorios</h2>
        <button
          onClick={fetchRepos}
          disabled={loading}
          className="p-2 bg-dark-700 rounded-lg active:scale-95 transition-transform"
        >
          <RefreshCw size={18} className={loading ? 'animate-spin' : ''} />
        </button>
      </div>

      {loading && repos.length === 0 && (
        <div className="flex justify-center py-8">
          <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-accent"></div>
        </div>
      )}

      <div className="space-y-3">
        {repos.map((repo) => (
          <RepoCard
            key={repo.github_id}
            repo={repo}
            onClick={() => navigate({ to: '/repos/$owner/$name', params: { owner: repo.owner, name: repo.name } })}
          />
        ))}
      </div>
    </div>
  );
}
