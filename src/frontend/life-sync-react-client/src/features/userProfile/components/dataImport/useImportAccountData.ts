import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';

import { endpoints } from '@/config/endpoints/endpoints';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { DataTransaction } from '@/features/userProfile/components/DataTransactions';
import { post } from '@/lib/apiClient';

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

const sendFile = (endpoint: string, file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  formData.append('format', 'json');

  return post<ImportResult, FormData>(endpoint, formData);
};

export const useImportAccountData = () => {
  const queryClient = useQueryClient();

  // The account request repeats until LifeSync answers, so the lists wait for it.
  const refreshData = async () => {
    await queryClient.invalidateQueries({
      queryKey: [endpointsOptions.getUserAccountData.key],
    });
    await queryClient.invalidateQueries({
      queryKey: [endpointsOptions.getUserTransactions.key],
    });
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
      void refreshData();
    },
  });

  return { preview, confirm };
};
