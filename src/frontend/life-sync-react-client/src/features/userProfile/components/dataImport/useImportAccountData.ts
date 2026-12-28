import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { endpoints } from '@/config/endpoints/endpoints';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { DataTransaction } from '@/features/userProfile/components/DataTransactions';
import { get, post } from '@/lib/apiClient';
import { IUserProfileDataModel } from '@/types/userProfileDataModel';

export interface ImportResult {
  newTransactions: DataTransaction[];
  skippedTransactions: DataTransaction[];
  countBefore: number;
  countAfter: number;
  balanceBefore: number;
  balanceAfter: number;
  currency: string;
}

export type ImportFailure =
  | 'file-invalid'
  | 'date-in-future'
  | 'another-currency'
  | 'import-failed'
  | 'no-answer';

interface IImportErrorResponse {
  errors?: { generalErrors?: ImportFailure[] };
}

export const getImportFailure = (error: Error): ImportFailure =>
  (isAxiosError<IImportErrorResponse>(error) &&
    error.response?.data?.errors?.generalErrors?.[0]) ||
  'no-answer';

const accountQueryKey = [endpointsOptions.getUserAccountData.key];
const accountRefreshQueryKey = ['account-refresh-after-import'];

const sendFile = (endpoint: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', 'json');

  return post<ImportResult, FormData>(endpoint, formData);
};

export const useImportAccountData = () => {
  const queryClient = useQueryClient();

  // A failed request of the account query itself would sign the user out.
  const refreshAccount = async () => {
    queryClient.removeQueries({ queryKey: accountRefreshQueryKey });

    const account = await queryClient
      .fetchQuery({
        queryKey: accountRefreshQueryKey,
        queryFn: () =>
          get<IUserProfileDataModel>(
            endpointsOptions.getUserAccountData.endpoint,
          ),
        retry: (_, error) =>
          !isAxiosError(error) || error.response?.status !== 401,
        retryDelay: 5_000,
      })
      .catch(() => null);
    if (!account) return;

    queryClient.invalidateQueries({
      queryKey: [endpointsOptions.getUserTransactions.key],
    });

    // The user may have signed out while LifeSync did not answer.
    if (queryClient.getQueryState(accountQueryKey)?.status === 'success') {
      queryClient.setQueryData(accountQueryKey, account);
    }
  };

  const preview = useMutation({
    networkMode: 'always',
    mutationFn: (file: File) =>
      sendFile(endpoints.account.previewAccountDataImport, file),
  });

  const confirm = useMutation({
    networkMode: 'always',
    mutationFn: (file: File) =>
      sendFile(endpoints.account.importAccountData, file),
    onSettled: () => {
      void refreshAccount();
    },
  });

  return { preview, confirm };
};
