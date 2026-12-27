import { useMutation, useQueryClient } from '@tanstack/react-query';
import { isAxiosError } from 'axios';
import { SubmitHandler, useForm } from 'react-hook-form';

import { endpoints } from '@/config/endpoints/endpoints';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { post } from '@/lib/apiClient';
import { useAuth } from '@/stores/AuthProvider';

export interface IWelcomeFormModel {
  firstName: string;
  lastName: string;
  languageId: string;
  currency: string;
  startingBalance: string;
}

interface ICompleteWelcomeRequestModel
  extends Omit<IWelcomeFormModel, 'startingBalance'> {
  startingBalance: number;
}

export const useCompleteWelcome = (onCompleted: () => void) => {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { control, handleSubmit } = useForm<IWelcomeFormModel>({
    defaultValues: {
      firstName: '',
      lastName: '',
      languageId: user?.language.id ?? '',
      currency: user?.balanceCurrency ?? '',
      startingBalance: user?.balanceAmount.toFixed(2) ?? '',
    },
  });

  const refreshAccount = () =>
    queryClient.invalidateQueries({
      queryKey: [endpointsOptions.getUserAccountData.key],
    });

  const mutation = useMutation({
    mutationFn: (data: ICompleteWelcomeRequestModel) =>
      post<string, ICompleteWelcomeRequestModel>(
        endpoints.account.completeWelcome,
        data,
      ),
    onSuccess: () => {
      onCompleted();
      return refreshAccount();
    },
    onError: (error) => {
      if (isAxiosError(error) && error.response?.status === 409) {
        return refreshAccount();
      }
    },
  });

  const onSubmit: SubmitHandler<IWelcomeFormModel> = (data) => {
    mutation.mutate({
      ...data,
      firstName: data.firstName.trim(),
      lastName: data.lastName.trim(),
      startingBalance: Number(data.startingBalance),
    });
  };

  return {
    control,
    onSubmit: handleSubmit(onSubmit),
    isSubmitting: mutation.isPending,
    isError: mutation.isError,
  };
};
