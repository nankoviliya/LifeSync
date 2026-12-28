import { isAxiosError } from 'axios';

import { Button } from '@/components/ui/button';
import { StatusBanner } from '@/components/ui/status-banner';
import { routePaths } from '@/config/routing/routePaths';
import { AuthEmailField } from '@/features/auth/components/AuthEmailField';
import { AuthFormFooter } from '@/features/auth/components/AuthFormFooter';
import { AuthPasswordField } from '@/features/auth/components/AuthPasswordField';
import { useRegistration } from '@/features/auth/register/hooks/useRegistration';
import { useAppTranslations } from '@/hooks/useAppTranslations';

const extractRegisterError = (error: unknown): string | null => {
  if (!isAxiosError(error) || error.response?.status !== 400) return null;

  const data = error.response.data as
    | { errors?: Record<string, string[] | string> }
    | undefined;

  if (!data?.errors || typeof data.errors !== 'object') return null;

  const messages = Object.values(data.errors)
    .flatMap((value) => (Array.isArray(value) ? value : [value]))
    .filter(
      (item): item is string => typeof item === 'string' && item.length > 0,
    );

  return messages.length > 0 ? messages.join(' ') : null;
};

export const Register = () => {
  const { translate } = useAppTranslations();
  const { control, onSubmit, isSubmitting, error, isError } = useRegistration();

  const errorMessage = isError
    ? (extractRegisterError(error) ??
      translate('auth-register-failed', {
        defaultValue:
          "We couldn't create your account. Please check your details and try again.",
      }))
    : null;

  return (
    <form className="flex flex-col" onSubmit={onSubmit} noValidate>
      <h1 className="type-page-heading m-0 mb-4 text-foreground min-[951px]:mb-6">
        {translate('auth-register-title', { defaultValue: 'Create account' })}
      </h1>

      <div className="flex flex-col gap-[15px]">
        <AuthEmailField id="register-email" control={control} />

        <AuthPasswordField
          id="register-password"
          control={control}
          autoComplete="new-password"
          placeholder={translate('auth-register-password-placeholder', {
            defaultValue: 'Create a password',
          })}
        />

        {errorMessage && (
          <StatusBanner variant="error" message={errorMessage} />
        )}

        <Button
          type="submit"
          loading={isSubmitting}
          className="mt-[5px] h-[46px] w-full text-[15px] font-semibold"
        >
          {translate('register-button-label', {
            defaultValue: 'Create account',
          })}
        </Button>

        <AuthFormFooter
          question={translate('auth-register-have-account', {
            defaultValue: 'Already have an account?',
          })}
          linkLabel={translate('auth-register-sign-in', {
            defaultValue: 'Sign in',
          })}
          to={routePaths.login.path}
        />
      </div>
    </form>
  );
};
