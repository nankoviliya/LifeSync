import { Control, Controller } from 'react-hook-form';

import { PasswordInput } from '@/components/ui/password-input';
import { AuthField } from '@/features/auth/components/AuthField';
import { IAuthCredentialsModel } from '@/features/auth/models/authCredentialsModel';
import { useAppTranslations } from '@/hooks/useAppTranslations';

interface AuthPasswordFieldProps {
  id: string;
  control: Control<IAuthCredentialsModel>;
  autoComplete: 'current-password' | 'new-password';
  placeholder: string;
  isRejected?: boolean;
}

export const AuthPasswordField = ({
  id,
  control,
  autoComplete,
  placeholder,
  isRejected = false,
}: AuthPasswordFieldProps) => {
  const { translate } = useAppTranslations();

  return (
    <Controller
      name="password"
      control={control}
      rules={{
        required: translate('auth-password-required', {
          defaultValue: 'Password is required.',
        }),
      }}
      render={({ field, fieldState }) => (
        <AuthField
          htmlFor={id}
          label={translate('auth-password-label', {
            defaultValue: 'Password',
          })}
          error={fieldState.error?.message}
        >
          <PasswordInput
            id={id}
            autoComplete={autoComplete}
            placeholder={placeholder}
            className="h-[45px]"
            aria-invalid={fieldState.invalid || isRejected}
            aria-describedby={fieldState.invalid ? `${id}-error` : undefined}
            {...field}
          />
        </AuthField>
      )}
    />
  );
};
