import { Link, useRouterState } from '@tanstack/react-router'
import { Home, PlusCircle, List, Settings } from 'lucide-react'
import type { ReactNode } from 'react'

interface LayoutProps {
  children: ReactNode
}

const navItems = [
  { icon: Home, label: 'Inicio', to: '/' },
  { icon: PlusCircle, label: 'Nueva', to: '/tasks/new' },
  { icon: List, label: 'Tareas', to: '/tasks' },
  { icon: Settings, label: 'Config', to: '/settings' },
]

export default function Layout({ children }: LayoutProps) {
  const router = useRouterState()
  const currentPath = router.location.pathname

  return (
    <div className="flex flex-col min-h-screen bg-dark-900 text-white">
      {/* Header */}
      <header className="sticky top-0 z-40 bg-dark-800 border-b border-dark-700 px-4 py-3">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 bg-accent rounded-lg flex items-center justify-center">
            <span className="text-white font-bold text-sm">C</span>
          </div>
          <h1 className="font-semibold text-lg">Codebot</h1>
        </div>
      </header>

      {/* Main content */}
      <main className="flex-1 overflow-y-auto pb-20">
        {children}
      </main>

      {/* Bottom Navigation */}
      <nav className="fixed bottom-0 left-0 right-0 bg-dark-800 border-t border-dark-700 z-50">
        <div className="flex items-center justify-around h-16">
          {navItems.map((item) => {
            const isActive = currentPath === item.to || currentPath.startsWith(item.to + '/')
            return (
              <Link
                key={item.to}
                to={item.to}
                className="flex flex-col items-center gap-1 py-2 px-3"
              >
                <item.icon
                  size={20}
                  className={isActive ? 'text-accent' : 'text-gray-400'}
                />
                <span
                  className={`text-[10px] ${
                    isActive ? 'text-accent' : 'text-gray-400'
                  }`}
                >
                  {item.label}
                </span>
              </Link>
            )
          })}
        </div>
      </nav>
    </div>
  )
}
