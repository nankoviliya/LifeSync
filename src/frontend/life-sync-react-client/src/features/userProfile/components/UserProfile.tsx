import { ReactNode } from 'react';

import navAvatarDay from '@/assets/nav-avatar-day.svg';
import navAvatarNight from '@/assets/nav-avatar-night.svg';
import { Toast, ToastRegion } from '@/components/ui/toast';
import { ExportAccountData } from '@/features/userProfile/components/dataExport/ExportAccountData';
import { ImportAccountData } from '@/features/userProfile/components/dataImport/ImportAccountData';
import { EditableName } from '@/features/userProfile/components/EditableName';
import { ProfileRow } from '@/features/userProfile/components/ProfileRow';
import { ProfileSelect } from '@/features/userProfile/components/ProfileSelect';
import {
  EditableField,
  useProfileEditing,
} from '@/features/userProfile/hooks/useProfileEditing';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useFrontendSettings } from '@/hooks/useFrontendSettings';
import { useTheme } from '@/hooks/useTheme';
import { useAuth } from '@/stores/AuthProvider';
import { Theme } from '@/types/theme';
import { formatCurrency } from '@/utils/formatCurrency';
import { getLanguageTranslation } from '@/utils/translationsUtilities';

const UNDO_VISIBLE_MS = 6500;

const getControlId = (field: EditableField) => `profile-${field}`;

const focusControl = (field: EditableField) =>
  document.getElementById(getControlId(field))?.focus();

export const UserProfile = () => {
  const { user } = useAuth();
  const { translate } = useAppTranslations();
  const { frontendSettings } = useFrontendSettings();
  const { theme, setTheme, isDarkMode } = useTheme();
  const { notice, showEmptyNotice, dismissNotice, ...fields } =
    useProfileEditing();

  if (!user) return null;

  const { language: languageField } = fields;
  const languages = frontendSettings?.languageOptions ?? [user.language];

  const nameRows = [
    {
      field: 'firstName',
      label: translate('profile-first-name-label', {
        defaultValue: 'First name',
      }),
    },
    {
      field: 'lastName',
      label: translate('profile-last-name-label', {
        defaultValue: 'Last name',
      }),
    },
  ] as const;

  const languageLabel = translate('profile-language-label', {
    defaultValue: 'Language',
  });
  const themeLabel = translate('profile-theme-label', {
    defaultValue: 'Theme',
  });

  const themeOptions: { value: Theme; label: string }[] = [
    {
      value: 'light',
      label: translate('theme-light-label', { defaultValue: 'Light' }),
    },
    {
      value: 'dark',
      label: translate('theme-dark-label', { defaultValue: 'Dark' }),
    },
    {
      value: 'system',
      label: translate('theme-system-label', { defaultValue: 'System' }),
    },
  ];

  const accountRows = [
    {
      label: translate('profile-username-label', { defaultValue: 'Username' }),
      value: user.userName,
    },
    {
      label: translate('profile-user-id-label', { defaultValue: 'User ID' }),
      value: user.userId,
    },
    {
      label: translate('profile-current-balance-label', {
        defaultValue: 'Current balance',
      }),
      value: formatCurrency(user.balanceAmount, user.balanceCurrency),
    },
  ];

  const savedMessages: Record<EditableField, string> = {
    firstName: translate('profile-first-name-saved', {
      defaultValue: 'First name saved.',
    }),
    lastName: translate('profile-last-name-saved', {
      defaultValue: 'Last name saved.',
    }),
    language: translate('profile-language-saved', {
      defaultValue: 'Language saved.',
    }),
  };

  const getNoticeMessage = ({ type, field }: NonNullable<typeof notice>) => {
    switch (type) {
      case 'saved':
        return savedMessages[field];
      case 'undone':
        return translate('profile-change-undone', {
          defaultValue: 'Change undone.',
        });
      case 'empty':
        return translate('profile-name-empty', {
          defaultValue: 'Name cannot be empty. Previous value kept.',
        });
    }
  };

  const undo = notice?.undo;

  const getRecoveryActions = (field: EditableField) => ({
    onRetry: () => {
      fields[field].retry();
      focusControl(field);
    },
    onCancel: () => {
      fields[field].cancel();
      focusControl(field);
    },
  });

  return (
    <div className="mx-auto max-w-[760px] pt-3 pb-10 md:pt-5 lg:pt-[30px]">
      <h1 className="type-page-heading">
        {translate('profile-title', { defaultValue: 'Profile' })}
      </h1>

      <div className="mt-6 flex items-center gap-3.5 md:gap-5">
        <img
          src={isDarkMode ? navAvatarNight : navAvatarDay}
          alt=""
          className="size-16 shrink-0 md:size-20"
        />
        <div className="min-w-0 wrap-anywhere">
          <p className="mb-[5px] text-[21px] leading-[1.2] font-semibold tracking-[-0.04em] md:text-2xl">
            {user.firstName} {user.lastName}
          </p>
          <p className="text-[#676b63] dark:text-muted-foreground">
            {user.email}
          </p>
        </div>
      </div>

      <ProfileSection
        title={translate('profile-personal-details-title', {
          defaultValue: 'Personal details',
        })}
      >
        {nameRows.map(({ field, label }) => {
          const { isSaving, failedValue, save } = fields[field];

          return (
            <ProfileRow
              key={field}
              label={label}
              isSaving={isSaving}
              failedValue={failedValue}
              {...getRecoveryActions(field)}
            >
              <EditableName
                id={getControlId(field)}
                label={label}
                value={user[field]}
                isLocked={isSaving || failedValue !== undefined}
                onSave={save}
                onEmpty={() => showEmptyNotice(field)}
              />
            </ProfileRow>
          );
        })}
      </ProfileSection>

      <ProfileSection
        title={translate('profile-preferences-title', {
          defaultValue: 'Preferences',
        })}
      >
        <ProfileRow
          label={languageLabel}
          isSaving={languageField.isSaving}
          failedValue={
            languageField.failedValue &&
            getLanguageTranslation(languageField.failedValue.code, translate)
          }
          {...getRecoveryActions('language')}
        >
          <ProfileSelect
            id={getControlId('language')}
            label={languageLabel}
            value={user.language.id}
            options={languages.map(({ id, code }) => ({
              value: id,
              label: getLanguageTranslation(code, translate),
            }))}
            isLocked={
              languageField.isSaving || languageField.failedValue !== undefined
            }
            onChange={(languageId) => {
              const language = languages.find(({ id }) => id === languageId);
              if (language) languageField.save(language);
            }}
          />
        </ProfileRow>
        <ProfileRow label={themeLabel}>
          <ProfileSelect
            id="profile-theme"
            label={themeLabel}
            value={theme}
            options={themeOptions}
            onChange={setTheme}
          />
        </ProfileRow>
      </ProfileSection>

      <ProfileSection
        title={translate('profile-account-title', { defaultValue: 'Account' })}
      >
        {accountRows.map(({ label, value }) => (
          <ProfileRow key={label} label={label}>
            <span className="pr-[5px]">{value}</span>
          </ProfileRow>
        ))}
      </ProfileSection>

      <section className="mt-[37px]">
        <h2 className="mb-4 text-xl leading-7 font-semibold">
          {translate('profile-your-data-title', { defaultValue: 'Your data' })}
        </h2>
        <div className="flex flex-col gap-4">
          <ExportAccountData />
          <ImportAccountData />
        </div>
      </section>

      <ToastRegion className="bottom-[calc(25px+env(safe-area-inset-bottom))]">
        {notice && (
          <Toast
            key={notice.id}
            message={getNoticeMessage(notice)}
            visibleMs={notice.type === 'empty' ? undefined : UNDO_VISIBLE_MS}
            action={
              undo && {
                label: translate('profile-undo-button', {
                  defaultValue: 'Undo',
                }),
                onClick: () => {
                  undo();
                  focusControl(notice.field);
                },
              }
            }
            onClose={dismissNotice}
          />
        )}
      </ToastRegion>
    </div>
  );
};

interface ProfileSectionProps {
  title: string;
  children: ReactNode;
}

const ProfileSection = ({ title, children }: ProfileSectionProps) => (
  <section className="mt-[26px] md:mt-[34px]">
    <h2 className="mb-[9px] text-xl leading-7 font-semibold tracking-[-0.025em]">
      {title}
    </h2>
    <dl>{children}</dl>
  </section>
);
