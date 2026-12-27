import { PropsWithChildren } from 'react';
import { Navigate } from 'react-router-dom';

import { routePaths } from '@/config/routing/routePaths';
import { useAuth } from '@/stores/AuthProvider';

export const RequireWelcomeCompleted = ({ children }: PropsWithChildren) => {
  const { user } = useAuth();

  if (!user?.hasCompletedWelcome)
    return <Navigate to={routePaths.welcome.path} replace />;
  return <>{children}</>;
};
