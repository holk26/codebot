import { useNavigate, useLocation } from '@tanstack/react-router';
import { Home, PlusCircle, List, Settings } from 'lucide-react';

export default function BottomNav() {
  const navigate = useNavigate();
  const location = useLocation();

  const navItems = [
    { icon: Home, label: 'Repos', path: '/' },
    { icon: PlusCircle, label: 'Nueva', path: '/tasks/new' },
    { icon: List, label: 'Tareas', path: '/tasks' },
    { icon: Settings, label: 'Ajustes', path: '/configure' },
  ];

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-dark-800 border-t border-dark-700 z-50">
      <div className="flex items-center justify-around py-2 max-w-lg mx-auto">
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;
          return (
            <button
              key={item.path}
              onClick={() => navigate({ to: item.path })}
              className={`flex flex-col items-center gap-1 px-4 py-1 rounded-lg transition-colors ${
                isActive ? 'text-accent' : 'text-gray-400 hover:text-gray-200'
              }`}
            >
              <item.icon size={20} />
              <span className="text-[10px]">{item.label}</span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
