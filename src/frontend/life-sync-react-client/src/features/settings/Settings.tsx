import { AppShellHeader } from '@/components/layouts/AppShellHeader';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Switch } from '@/components/ui/switch';
import { AppearanceThemeControl } from '@/features/settings/components/AppearanceThemeControl';
import { SettingsRow } from '@/features/settings/components/SettingsRow';
import { SettingsSection } from '@/features/settings/components/SettingsSection';
import { SettingsSubNav } from '@/features/settings/components/SettingsSubNav';
import { useAppTranslations } from '@/hooks/useAppTranslations';

interface SwitchSetting {
  titleKey: string;
  title: string;
  descriptionKey: string;
  description: string;
  ariaLabelKey: string;
  ariaLabel: string;
  first?: boolean;
}

const appearanceSwitches: SwitchSetting[] = [
  {
    titleKey: 'settings-reduce-motion-title',
    title: 'Reduce motion',
    descriptionKey: 'settings-reduce-motion-desc',
    description: 'Turn off non-essential animations.',
    ariaLabelKey: 'settings-reduce-motion-aria',
    ariaLabel: 'Reduce motion (coming soon)',
  },
  {
    titleKey: 'settings-compact-title',
    title: 'Compact mode',
    descriptionKey: 'settings-compact-desc',
    description: 'Tighter density across the app.',
    ariaLabelKey: 'settings-compact-mode-aria',
    ariaLabel: 'Compact mode (coming soon)',
  },
];

const notificationSwitches: SwitchSetting[] = [
  {
    first: true,
    titleKey: 'settings-digest-title',
    title: 'Weekly digest',
    descriptionKey: 'settings-digest-desc',
    description: 'Every Sunday evening, your week in review.',
    ariaLabelKey: 'settings-weekly-digest-aria',
    ariaLabel: 'Weekly digest (coming soon)',
  },
  {
    titleKey: 'settings-budget-alerts-title',
    title: 'Budget alerts',
    descriptionKey: 'settings-budget-alerts-desc',
    description: "Ping when you're close to a limit.",
    ariaLabelKey: 'settings-budget-alerts-aria',
    ariaLabel: 'Budget alerts (coming soon)',
  },
  {
    titleKey: 'settings-product-updates-title',
    title: 'Product updates',
    descriptionKey: 'settings-product-updates-desc',
    description: 'Occasional emails when we ship something new.',
    ariaLabelKey: 'settings-product-updates-aria',
    ariaLabel: 'Product updates (coming soon)',
  },
];

export const Settings = () => {
  const { translate } = useAppTranslations();

  const renderSwitchRow = (setting: SwitchSetting) => (
    <SettingsRow
      key={setting.titleKey}
      first={setting.first}
      title={translate(setting.titleKey, { defaultValue: setting.title })}
      description={translate(setting.descriptionKey, {
        defaultValue: setting.description,
      })}
      control={
        <Switch
          disabled
          aria-label={translate(setting.ariaLabelKey, {
            defaultValue: setting.ariaLabel,
          })}
        />
      }
    />
  );

  const navItems = [
    {
      id: 'general',
      label: translate('settings-nav-general', { defaultValue: 'General' }),
    },
    {
      id: 'appearance',
      label: translate('settings-nav-appearance', {
        defaultValue: 'Appearance',
      }),
    },
    {
      id: 'notifications',
      label: translate('settings-nav-notifications', {
        defaultValue: 'Notifications',
      }),
    },
    {
      id: 'security',
      label: translate('settings-nav-security', { defaultValue: 'Security' }),
    },
    {
      id: 'data',
      label: translate('settings-nav-data', { defaultValue: 'Data & privacy' }),
    },
    {
      id: 'danger',
      label: translate('settings-nav-danger', { defaultValue: 'Danger zone' }),
    },
  ];

  return (
    <>
      <AppShellHeader
        title={translate('page-settings-title', { defaultValue: 'Settings' })}
        subtitle={translate('page-settings-subtitle', {
          defaultValue: 'Preferences',
        })}
        actions={
          <Button type="button" variant="secondary" disabled>
            {translate('settings-save', { defaultValue: 'Save changes' })}
          </Button>
        }
      />

      <div className="grid grid-cols-1 gap-6 md:grid-cols-[220px_1fr]">
        <SettingsSubNav items={navItems} activeId="appearance" />

        <div className="flex flex-col gap-[18px]">
          {/* Appearance — the only functional section */}
          <SettingsSection
            id="appearance"
            title={translate('settings-appearance-title', {
              defaultValue: 'Appearance',
            })}
            description={translate('settings-appearance-desc', {
              defaultValue: 'How LifeSync looks on this device.',
            })}
          >
            <SettingsRow
              first
              title={translate('settings-theme-title', {
                defaultValue: 'Theme',
              })}
              description={translate('settings-theme-desc', {
                defaultValue: 'Match your preference or the system.',
              })}
              control={<AppearanceThemeControl />}
            />
            {appearanceSwitches.map(renderSwitchRow)}
          </SettingsSection>

          {/* Notifications — visual only */}
          <SettingsSection
            id="notifications"
            title={translate('settings-notifications-title', {
              defaultValue: 'Notifications',
            })}
            description={translate('settings-notifications-desc', {
              defaultValue: 'Pick what lands in your inbox.',
            })}
          >
            {notificationSwitches.map(renderSwitchRow)}
          </SettingsSection>

          {/* Security — visual only */}
          <SettingsSection
            id="security"
            title={translate('settings-security-title', {
              defaultValue: 'Security',
            })}
            description={translate('settings-security-desc', {
              defaultValue: 'Keep your account safe.',
            })}
          >
            <SettingsRow
              first
              title={translate('settings-2fa-title', {
                defaultValue: 'Two-factor authentication',
              })}
              description={translate('settings-2fa-desc', {
                defaultValue: 'Authenticator app. Strongly recommended.',
              })}
              control={
                <Badge variant="secondary">
                  {translate('settings-2fa-disabled', {
                    defaultValue: 'Not set up',
                  })}
                </Badge>
              }
            />
            <SettingsRow
              title={translate('settings-password-title', {
                defaultValue: 'Change password',
              })}
              description={translate('settings-password-desc', {
                defaultValue: 'Update your password regularly.',
              })}
              control={
                <Button type="button" variant="outline" size="sm" disabled>
                  {translate('settings-password-button', {
                    defaultValue: 'Change',
                  })}
                </Button>
              }
            />
            <SettingsRow
              title={translate('settings-sessions-title', {
                defaultValue: 'Active sessions',
              })}
              description={translate('settings-sessions-desc', {
                defaultValue: 'Devices currently signed in.',
              })}
              control={
                <Button type="button" variant="ghost" size="sm" disabled>
                  {translate('settings-sessions-button', {
                    defaultValue: 'Manage →',
                  })}
                </Button>
              }
            />
          </SettingsSection>

          {/* Data & privacy — visual only (real export/import lives on Profile) */}
          <SettingsSection
            id="data"
            title={translate('settings-data-title', {
              defaultValue: 'Data & privacy',
            })}
            description={translate('settings-data-desc', {
              defaultValue:
                'Export or import your account data from your profile.',
            })}
          >
            <SettingsRow
              first
              title={translate('settings-data-export-title', {
                defaultValue: 'Export & import',
              })}
              description={translate('settings-data-export-desc', {
                defaultValue: 'Manage your data on the Profile page.',
              })}
              control={
                <Button type="button" variant="outline" size="sm" disabled>
                  {translate('settings-data-export-button', {
                    defaultValue: 'On Profile',
                  })}
                </Button>
              }
            />
          </SettingsSection>

          {/* Danger zone — visual only */}
          <SettingsSection
            id="danger"
            danger
            title={translate('settings-danger-title', {
              defaultValue: 'Danger zone',
            })}
            description={translate('settings-danger-desc', {
              defaultValue: "These actions can't be undone.",
            })}
          >
            <SettingsRow
              first
              title={translate('settings-wipe-title', {
                defaultValue: 'Delete all transactions',
              })}
              description={translate('settings-wipe-desc', {
                defaultValue: 'Keep your account, wipe the ledger.',
              })}
              control={
                <Button type="button" variant="outline" size="sm" disabled>
                  {translate('settings-wipe-button', { defaultValue: 'Wipe' })}
                </Button>
              }
            />
            <SettingsRow
              title={translate('settings-delete-account-title', {
                defaultValue: 'Delete account',
              })}
              description={translate('settings-delete-account-desc', {
                defaultValue: 'Permanent. This cannot be undone.',
              })}
              control={
                <Button type="button" variant="destructive" size="sm" disabled>
                  {translate('settings-delete-account-button', {
                    defaultValue: 'Delete',
                  })}
                </Button>
              }
            />
          </SettingsSection>
        </div>
      </div>
    </>
  );
};
