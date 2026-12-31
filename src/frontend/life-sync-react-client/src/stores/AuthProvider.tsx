import { useQuery, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { createContext, PropsWithChildren, useContext, useMemo } from 'react';

import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { get } from '@/lib/apiClient';
import { IUserProfileDataModel } from '@/types/userProfileDataModel';

interface AuthContextType {
  isAuthenticated: boolean;
  isLoading: boolean;
  user: IUserProfileDataModel | null;
}

export const AuthContext = createContext<AuthContextType | undefined>(
  undefined,
);

const accountQueryKey = [endpointsOptions.getUserAccountData.key];

// Only a 401 means signed out. It arrives here after the session renewal failed too.
const getSignedInUser = async () => {
  try {
    return await get<IUserProfileDataModel>(
      endpointsOptions.getUserAccountData.endpoint,
    );
  } catch (error) {
    if (isAxiosError(error) && error.response?.status === 401) return null;
    throw error;
  }
};

export const AuthProvider = ({ children }: PropsWithChildren) => {
  const queryClient = useQueryClient();
  const { data, isLoading } = useQuery({
    queryKey: accountQueryKey,
    queryFn: getSignedInUser,
    staleTime: 86_400_000,
    retry: () => Boolean(queryClient.getQueryData(accountQueryKey)),
    retryDelay: 5_000,
  });

  const user = data ?? null;

  const value = useMemo(
    () => ({ isAuthenticated: user !== null, isLoading, user }),
    [isLoading, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider');
  }

  return context;
};
