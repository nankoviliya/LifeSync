import { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';

import { SkeletonLoader } from '@/components/loaders/SkeletonLoader';
import { routePaths } from '@/config/routing/routePaths';
import { useAuth } from '@/stores/AuthProvider';

export const RequireUnauth = ({ children }: PropsWithChildren) => {
  const { isAuthenticated, isLoading, user } = useAuth();

  if (isLoading) return <SkeletonLoader />;
  if (isAuthenticated) {
    const { path } = user?.hasCompletedWelcome
      ? routePaths.home
      : routePaths.welcome;
    return <Navigate to={path} replace />;
  }
  return <>{children}</>;
};
