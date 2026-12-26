import { Outlet } from 'react-router-dom';

import { AppHeader } from '@/components/layouts/AppHeader';
import { useAuth } from '@/stores/AuthProvider';

export const AppShell = () => {
  const { user } = useAuth();

  const displayName = user
    ? `${user.firstName ?? ''} ${user.lastName ?? ''}`.trim() ||
      (user.email ?? '')
    : '';

  return (
    <div className="min-h-dvh w-full bg-background text-foreground">
      <div className="mx-auto w-[min(1100px,91%)]">
        <AppHeader displayName={displayName} />
        <main className="pb-10 pt-2 md:pb-12 md:pt-4">
          <Outlet />
        </main>
      </div>
    </div>
  );
};
