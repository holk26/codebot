import { Star, GitBranch } from 'lucide-react';
import type { Repository } from '../stores/useRepoStore';

interface RepoCardProps {
  repo: Repository;
  onClick: () => void;
}

export default function RepoCard({ repo, onClick }: RepoCardProps) {
  return (
    <div
      onClick={onClick}
      className="bg-dark-800 rounded-xl p-4 border border-dark-700 cursor-pointer active:scale-[0.98] transition-transform"
    >
      <div className="flex items-start justify-between">
        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-white truncate">{repo.name}</h3>
          <p className="text-sm text-gray-400 truncate">{repo.owner}</p>
        </div>
        {repo.language && (
          <span className="text-xs bg-dark-700 px-2 py-1 rounded-full text-gray-300">
            {repo.language}
          </span>
        )}
      </div>
      
      {repo.description && (
        <p className="text-sm text-gray-400 mt-2 line-clamp-2">{repo.description}</p>
      )}
      
      <div className="flex items-center gap-4 mt-3 text-sm text-gray-400">
        <div className="flex items-center gap-1">
          <Star size={14} />
          <span>{repo.stars}</span>
        </div>
        <div className="flex items-center gap-1">
          <GitBranch size={14} />
          <span>{repo.default_branch}</span>
        </div>
      </div>
    </div>
  );
}
