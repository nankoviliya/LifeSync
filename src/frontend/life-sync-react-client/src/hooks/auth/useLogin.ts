import { useMutation } from '@tanstack/react-query';
import { SubmitHandler, useForm } from 'react-hook-form';

import { endpoints } from '@/config/endpoints/endpoints';
import { useSessionStart } from '@/hooks/auth/useSessionStart';
import { post } from '@/lib/apiClient';

export interface ILoginRequestModel {
  email: string;
  password: string;
}

export const useLogin = () => {
  const startSession = useSessionStart();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ILoginRequestModel>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: ILoginRequestModel) => {
      return post<void, ILoginRequestModel>(endpoints.auth.login, data);
    },
    onSuccess: () => startSession({ throwOnError: true }),
  });

  // `isSubmitting` is set at once, so a double click sends one request.
  const onSubmit: SubmitHandler<ILoginRequestModel> = (data) =>
    mutation.mutateAsync(data).catch(() => undefined);

  return {
    control,
    onSubmit: handleSubmit(onSubmit),
    isLoginPending: isSubmitting,
    error: mutation.error,
    isError: mutation.isError,
  };
};
