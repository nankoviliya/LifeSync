import { isAxiosError } from 'axios';

import { Button } from '@/components/ui/button';
import { StatusBanner } from '@/components/ui/status-banner';
import { routePaths } from '@/config/routing/routePaths';
import { AuthEmailField } from '@/features/auth/components/AuthEmailField';
import { AuthFormFooter } from '@/features/auth/components/AuthFormFooter';
import { AuthPasswordField } from '@/features/auth/components/AuthPasswordField';
import { useLogin } from '@/hooks/auth/useLogin';
import { useAppTranslations } from '@/hooks/useAppTranslations';

export const Login = () => {
  const { translate } = useAppTranslations();
  const { control, onSubmit, isLoginPending, error, isError } = useLogin();

  const is401 =
    isError && isAxiosError(error) && error.response?.status === 401;

  const errorMessage = isError
    ? is401
      ? translate('auth-invalid-credentials', {
          defaultValue: 'Invalid email or password.',
        })
      : translate('auth-login-failed', {
          defaultValue:
            "We couldn't sign you in. Please check your details and try again.",
        })
    : null;

  return (
    <form className="flex flex-col" onSubmit={onSubmit} noValidate>
      <h1 className="type-page-heading m-0 mb-4 text-foreground min-[951px]:mb-6">
        {translate('auth-login-title', { defaultValue: 'Welcome back' })}
      </h1>

      <div className="flex flex-col gap-[15px]">
        <AuthEmailField id="login-email" control={control} isRejected={is401} />

        <AuthPasswordField
          id="login-password"
          control={control}
          autoComplete="current-password"
          placeholder={translate('auth-password-placeholder', {
            defaultValue: 'Enter your password',
          })}
          isRejected={is401}
        />

        {errorMessage && (
          <StatusBanner variant="error" message={errorMessage} />
        )}

        <Button
          type="submit"
          loading={isLoginPending}
          className="mt-[5px] h-[46px] w-full text-[15px] font-semibold"
        >
          {translate('login-button-label', { defaultValue: 'Sign in' })}
        </Button>

        <AuthFormFooter
          question={translate('auth-login-no-account', {
            defaultValue: 'New to LifeSync?',
          })}
          linkLabel={translate('auth-login-create-account', {
            defaultValue: 'Create account',
          })}
          to={routePaths.register.path}
        />
      </div>
    </form>
  );
};
