import { InvalidateOptions, useQueryClient } from '@tanstack/react-query';

import { endpointsOptions } from '@/config/endpoints/endpointsOptions';

export const useSessionStart = () => {
  const queryClient = useQueryClient();

  return (options?: InvalidateOptions) => {
    // An expired session ends without a sign-out, so the previous account's data goes here.
    queryClient.removeQueries({ type: 'inactive' });

    return queryClient.invalidateQueries(
      { queryKey: [endpointsOptions.getUserAccountData.key] },
      options,
    );
  };
};
