import { createRootRoute, Outlet } from '@tanstack/react-router';
import BottomNav from '../shared/components/BottomNav';

export const Route = createRootRoute({
  component: RootComponent,
});

function RootComponent() {
  const isAuthPage = typeof window !== 'undefined' && (
    window.location.hash.includes('/login') || 
    window.location.hash.includes('/onboarding')
  );

  return (
    <div className="min-h-screen bg-dark-900 text-white pb-16">
      <Outlet />
      {!isAuthPage && <BottomNav />}
    </div>
  );
}
