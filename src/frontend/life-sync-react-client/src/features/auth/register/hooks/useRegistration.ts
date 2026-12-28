import { useMutation } from '@tanstack/react-query';
import { SubmitHandler, useForm } from 'react-hook-form';
import { useNavigate } from 'react-router-dom';

import { endpoints } from '@/config/endpoints/endpoints';
import { routePaths } from '@/config/routing/routePaths';
import { IRegisterRequestModel } from '@/features/auth/register/models/registerRequestModel';
import { useSessionStart } from '@/hooks/auth/useSessionStart';
import { post } from '@/lib/apiClient';

export const useRegistration = () => {
  const startSession = useSessionStart();
  const navigate = useNavigate();

  const { control, handleSubmit } = useForm<IRegisterRequestModel>({
    defaultValues: {
      email: '',
      password: '',
    },
  });

  const mutation = useMutation({
    mutationFn: async (data: IRegisterRequestModel) => {
      return post<void, IRegisterRequestModel>(endpoints.auth.register, data);
    },
    onSuccess: async () => {
      await startSession();
      navigate(routePaths.welcome.path, { replace: true });
    },
  });

  const onSubmit: SubmitHandler<IRegisterRequestModel> = (data) => {
    mutation.mutate(data);
  };

  return {
    control,
    onSubmit: handleSubmit(onSubmit),
    isSubmitting: mutation.isPending,
    error: mutation.error,
    isError: mutation.isError,
  };
};
