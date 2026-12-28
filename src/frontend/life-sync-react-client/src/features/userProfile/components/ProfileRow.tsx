import { ReactNode } from 'react';

import { Button } from '@/components/ui/button';
import { useAppTranslations } from '@/hooks/useAppTranslations';

interface ProfileRowProps {
  label: string;
  children: ReactNode;
  isSaving?: boolean;
  failedValue?: string;
  onRetry?: () => void;
  onCancel?: () => void;
}

const ACTION_CLASSES =
  'px-1.5 font-semibold text-[#3b6253] dark:text-foreground';

export const ProfileRow = ({
  label,
  children,
  isSaving,
  failedValue,
  onRetry,
  onCancel,
}: ProfileRowProps) => {
  const { translate } = useAppTranslations();

  return (
    <div className="relative flex min-h-[58px] items-center justify-between gap-3 border-t border-[#deded5] py-2 md:min-h-[62px] dark:border-border">
      <dt className="max-w-1/2 text-[#676b63] dark:text-muted-foreground">
        {label}
      </dt>
      <dd className="flex min-w-0 flex-1 flex-col items-end text-right font-medium wrap-anywhere">
        {children}
        <span
          role="status"
          className="absolute right-[5px] bottom-0.5 text-xs font-normal text-[#676b63] dark:text-muted-foreground"
        >
          {isSaving && translate('profile-saving', { defaultValue: 'Saving…' })}
        </span>
        {failedValue !== undefined && (
          <div
            role="alert"
            className="flex flex-wrap items-center justify-end py-[5px] text-sm"
          >
            <span className="mr-0.5 text-[#676b63] dark:text-muted-foreground">
              {translate('profile-save-error', {
                defaultValue: 'Couldn\'t save "{{value}}".',
                value: failedValue,
              })}
            </span>
            <Button variant="link" className={ACTION_CLASSES} onClick={onRetry}>
              {translate('profile-retry-button', { defaultValue: 'Try again' })}
            </Button>
            <Button
              variant="link"
              className={`-mr-1.5 ${ACTION_CLASSES}`}
              onClick={onCancel}
            >
              {translate('profile-cancel-button', { defaultValue: 'Cancel' })}
            </Button>
          </div>
        )}
      </dd>
    </div>
  );
};
