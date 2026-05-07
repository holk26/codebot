import type { ReactNode } from 'react';
import { useLocation } from 'react-router-dom';
import { Home, PlusCircle, List, Settings, Menu, X } from 'lucide-react';
import { useState } from 'react';
import Navbar from './Navbar';
import Footer from './Footer';
import { useIsMobile } from '@/hooks/use-mobile';

interface LayoutProps {
  children: ReactNode;
  pageTitle?: string;
}

const MOBILE_NAV_ITEMS = [
  { icon: Home, label: 'Inicio', to: '/' },
  { icon: PlusCircle, label: 'Nueva', to: '/tasks/new' },
  { icon: List, label: 'Tareas', to: '/tasks' },
  { icon: Settings, label: 'Config', to: '/configure' },
];

export default function Layout({ children, pageTitle }: LayoutProps) {
  const isMobile = useIsMobile();
  const location = useLocation();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  if (isMobile) {
    return (
      <div className="flex flex-col min-h-[100dvh]" style={{ backgroundColor: 'var(--bg-primary)' }}>
        {/* Mobile Header */}
        <header
          className="sticky top-0 z-40 flex items-center justify-between px-4 shrink-0"
          style={{
            height: '52px',
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <div className="flex items-center gap-2">
            <div
              className="w-8 h-8 rounded-lg flex items-center justify-center"
              style={{ backgroundColor: 'var(--accent-glow)' }}
            >
              <span className="text-sm font-bold" style={{ color: 'var(--accent)' }}>N</span>
            </div>
            <h1 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
              {pageTitle || 'Codebot'}
            </h1>
          </div>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 rounded-lg"
            style={{ color: 'var(--text-secondary)' }}
          >
            {mobileMenuOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </header>

        {/* Mobile Menu Overlay */}
        {mobileMenuOpen && (
          <div
            className="fixed inset-0 z-50 flex flex-col"
            style={{ backgroundColor: 'var(--bg-primary)' }}
          >
            <div
              className="flex items-center justify-between px-4 shrink-0"
              style={{
                height: '52px',
                backgroundColor: 'var(--bg-secondary)',
                borderBottom: '1px solid var(--border-color)',
              }}
            >
              <h1 className="font-display text-base font-semibold" style={{ color: 'var(--text-primary)' }}>
                Menú
              </h1>
              <button
                onClick={() => setMobileMenuOpen(false)}
                className="p-2 rounded-lg"
                style={{ color: 'var(--text-secondary)' }}
              >
                <X size={20} />
              </button>
            </div>
            <nav className="flex-1 p-4 space-y-2">
              {[
                { icon: Home, label: 'Dashboard', to: '/' },
                { icon: PlusCircle, label: 'Nueva Tarea', to: '/tasks/new' },
                { icon: List, label: 'Mis Tareas', to: '/tasks' },
                { icon: List, label: 'Logs', to: '/logs' },
                { icon: Settings, label: 'Configuración', to: '/configure' },
                { icon: Settings, label: 'Procesos', to: '/process' },
                { icon: Settings, label: 'Servicios', to: '/services' },
                { icon: Settings, label: 'Actualizaciones', to: '/updates' },
              ].map((item) => (
                <a
                  key={item.to}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    setMobileMenuOpen(false);
                    window.location.href = item.to;
                  }}
                  className="flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium"
                  style={{
                    backgroundColor: location.pathname === item.to ? 'var(--accent-glow)' : 'transparent',
                    color: location.pathname === item.to ? 'var(--accent)' : 'var(--text-secondary)',
                  }}
                >
                  <item.icon size={18} />
                  {item.label}
                </a>
              ))}
            </nav>
          </div>
        )}

        {/* Main content */}
        <main className="flex-1 overflow-y-auto" style={{ paddingBottom: '80px' }}>
          {children}
        </main>

        {/* Mobile Bottom Navigation */}
        <nav
          className="fixed bottom-0 left-0 right-0 z-40 flex items-center justify-around px-2"
          style={{
            height: '64px',
            backgroundColor: 'var(--bg-secondary)',
            borderTop: '1px solid var(--border-color)',
            paddingBottom: 'env(safe-area-inset-bottom)',
          }}
        >
          {MOBILE_NAV_ITEMS.map((item) => {
            const isActive = location.pathname === item.to;
            return (
              <a
                key={item.to}
                href={item.to}
                onClick={(e) => {
                  e.preventDefault();
                  window.location.href = item.to;
                }}
                className="flex flex-col items-center justify-center gap-1 py-2 px-3 rounded-lg"
                style={{
                  color: isActive ? 'var(--accent)' : 'var(--text-secondary)',
                  minWidth: '64px',
                }}
              >
                <item.icon size={20} strokeWidth={isActive ? 2.5 : 2} />
                <span className="text-[10px] font-medium">{item.label}</span>
              </a>
            );
          })}
        </nav>
      </div>
    );
  }

  // Desktop Layout (original)
  return (
    <div className="flex min-h-[100dvh]">
      <Navbar />
      <div
        className="flex-1 flex flex-col transition-all duration-300"
        style={{ marginLeft: '240px' }}
      >
        {/* Top Bar */}
        <header
          className="sticky top-0 z-40 flex items-center justify-between px-6 shrink-0"
          style={{
            height: '56px',
            backgroundColor: 'var(--bg-secondary)',
            borderBottom: '1px solid var(--border-color)',
          }}
        >
          <h1
            className="font-display text-lg font-semibold"
            style={{ color: 'var(--text-primary)' }}
          >
            {pageTitle || 'Dashboard'}
          </h1>
          <div className="flex items-center gap-3">
            <button
              className="flex items-center gap-2 px-4 rounded-lg text-sm font-medium transition-all duration-200"
              style={{
                height: '36px',
                backgroundColor: 'var(--bg-tertiary)',
                color: 'var(--text-primary)',
                border: '1px solid var(--border-color)',
              }}
            >
              Quick Actions
            </button>
          </div>
        </header>

        {/* Main content */}
        <main className="flex-1 p-6 overflow-y-auto">
          <div className="mx-auto max-w-[1200px]">
            {children}
          </div>
        </main>

        <Footer />
      </div>
    </div>
  );
}
