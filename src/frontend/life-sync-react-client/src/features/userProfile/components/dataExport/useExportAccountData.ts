import { useMutation } from '@tanstack/react-query';

import { endpoints } from '@/config/endpoints/endpoints';
import { get } from '@/lib/apiClient';

const JSON_FORMAT = 1;

interface IExportAccountResponse {
  encodedData: string;
  contentType: string;
  fileName: string;
}

const downloadAccountData = async () => {
  const { encodedData, contentType, fileName } =
    await get<IExportAccountResponse>(endpoints.account.exportAccountData, {
      params: { format: JSON_FORMAT },
    });

  const url = URL.createObjectURL(
    new Blob([atob(encodedData)], { type: contentType }),
  );
  const link = document.createElement('a');
  link.href = url;
  link.download = fileName;
  link.click();
  URL.revokeObjectURL(url);
};

export const useExportAccountData = () =>
  useMutation({
    networkMode: 'always',
    mutationFn: downloadAccountData,
  });
