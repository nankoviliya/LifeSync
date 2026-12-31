import { Control, Controller } from 'react-hook-form';

import { Input } from '@/components/ui/input';
import { AuthField } from '@/features/auth/components/AuthField';
import { IAuthCredentialsModel } from '@/features/auth/models/authCredentialsModel';
import { useAppTranslations } from '@/hooks/useAppTranslations';

const EMAIL_PATTERN = /^[^\s@]+@[^\s@.]+\.[^\s@]+$/;

interface AuthEmailFieldProps {
  id: string;
  control: Control<IAuthCredentialsModel>;
  isRejected?: boolean;
}

export const AuthEmailField = ({
  id,
  control,
  isRejected = false,
}: AuthEmailFieldProps) => {
  const { translate } = useAppTranslations();

  return (
    <Controller
      name="email"
      control={control}
      rules={{
        required: translate('auth-email-required', {
          defaultValue: 'Email is required.',
        }),
        pattern: {
          value: EMAIL_PATTERN,
          message: translate('auth-email-invalid', {
            defaultValue: 'Enter a valid email address.',
          }),
        },
      }}
      render={({ field, fieldState }) => (
        <AuthField
          htmlFor={id}
          label={translate('auth-email-label', { defaultValue: 'Email' })}
          error={fieldState.error?.message}
        >
          <Input
            id={id}
            type="email"
            autoComplete="email"
            placeholder={translate('auth-email-placeholder', {
              defaultValue: 'you@example.com',
            })}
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
