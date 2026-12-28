import { Button } from '@/components/ui/button';
import { StatusBanner } from '@/components/ui/status-banner';
import {
  WelcomeSelectField,
  WelcomeTextField,
} from '@/features/welcome/components/WelcomeFields';
import { WelcomeSection } from '@/features/welcome/components/WelcomeSection';
import { useCompleteWelcome } from '@/features/welcome/hooks/useCompleteWelcome';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useFrontendSettings } from '@/hooks/useFrontendSettings';
import { getLanguageTranslation } from '@/utils/translationsUtilities';

interface WelcomeFormProps {
  onCompleted: () => void;
}

export const WelcomeForm = ({ onCompleted }: WelcomeFormProps) => {
  const { translate } = useAppTranslations();
  const {
    frontendSettings,
    isError: isOptionsError,
    refetch,
  } = useFrontendSettings();
  const { control, onSubmit, isSubmitting, isError } =
    useCompleteWelcome(onCompleted);

  const firstNameLabel = translate('welcome-first-name-label', {
    defaultValue: 'First name',
  });
  const lastNameLabel = translate('welcome-last-name-label', {
    defaultValue: 'Last name',
  });
  const notBlank = (message: string) => (value: string) =>
    value.trim() !== '' || message;

  return (
    <form
      className="mx-auto mt-[clamp(24px,4vh,46px)] w-full max-w-[920px] md:mt-11 md:[@media(max-height:800px)]:mt-[22px]"
      onSubmit={onSubmit}
      noValidate
    >
      <WelcomeSection
        step="01"
        title={translate('welcome-about-title', { defaultValue: 'About you' })}
        isPrimary
      >
        <WelcomeTextField
          control={control}
          name="firstName"
          label={firstNameLabel}
          rules={{
            validate: notBlank(
              translate('welcome-first-name-required', {
                defaultValue: 'First name is required.',
              }),
            ),
          }}
          placeholder={firstNameLabel}
          autoComplete="given-name"
          maxLength={100}
        />
        <WelcomeTextField
          control={control}
          name="lastName"
          label={lastNameLabel}
          rules={{
            validate: notBlank(
              translate('welcome-last-name-required', {
                defaultValue: 'Last name is required.',
              }),
            ),
          }}
          placeholder={lastNameLabel}
          autoComplete="family-name"
          maxLength={100}
        />
        <WelcomeSelectField
          control={control}
          name="languageId"
          label={translate('welcome-language-label', {
            defaultValue: 'Language',
          })}
          options={(frontendSettings?.languageOptions ?? []).map(
            ({ id, code }) => ({
              value: id,
              label: getLanguageTranslation(code, translate),
            }),
          )}
        />
      </WelcomeSection>

      <WelcomeSection
        step="02"
        title={translate('welcome-money-title', { defaultValue: 'Money' })}
      >
        <WelcomeSelectField
          control={control}
          name="currency"
          label={translate('welcome-currency-label', {
            defaultValue: 'Currency',
          })}
          options={(frontendSettings?.currencyOptions ?? []).map(
            ({ code }) => ({ value: code, label: code }),
          )}
        />
        <WelcomeTextField
          control={control}
          name="startingBalance"
          label={translate('welcome-balance-label', {
            defaultValue: 'Starting balance',
          })}
          rules={{
            required: translate('welcome-balance-required', {
              defaultValue: 'Starting balance is required.',
            }),
            min: {
              value: 0,
              message: translate('welcome-balance-invalid', {
                defaultValue: 'Enter 0 or more.',
              }),
            },
          }}
          type="number"
          inputMode="decimal"
          min="0"
          step="0.01"
          className="md:col-span-2"
        />
      </WelcomeSection>

      {isOptionsError && (
        <StatusBanner
          variant="error"
          className="mb-4"
          message={translate('welcome-options-failed', {
            defaultValue: 'We couldn’t load languages and currencies.',
          })}
          onRetry={refetch}
          retryLabel={translate('welcome-options-retry', {
            defaultValue: 'Try again',
          })}
        />
      )}

      {isError && (
        <StatusBanner
          variant="error"
          className="mb-4"
          message={translate('welcome-save-failed', {
            defaultValue: 'We couldn’t save your details. Please try again.',
          })}
        />
      )}

      <div className="flex justify-end">
        <Button
          type="submit"
          loading={isSubmitting}
          className="h-[51px] w-full rounded-[12px] px-7 text-base font-medium shadow-none md:w-auto md:min-w-[230px] lg:min-w-[192px]"
        >
          {translate('welcome-submit-button', {
            defaultValue: 'Save and continue',
          })}
        </Button>
      </div>
    </form>
  );
};
