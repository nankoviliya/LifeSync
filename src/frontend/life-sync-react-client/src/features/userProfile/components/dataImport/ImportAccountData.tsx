import { Upload } from 'lucide-react';
import { ChangeEvent, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { DataError } from '@/features/userProfile/components/DataError';
import { ImportPreview } from '@/features/userProfile/components/dataImport/ImportPreview';
import {
  getImportFailure,
  ImportFailure,
  useImportAccountData,
} from '@/features/userProfile/components/dataImport/useImportAccountData';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useAuth } from '@/stores/AuthProvider';

const ACTION_CLASSES = 'h-[45px] px-[18px] text-[15px] has-[>svg]:px-[18px]';

export const ImportAccountData = () => {
  const { translate } = useAppTranslations();
  const { user } = useAuth();
  const { preview, confirm } = useImportAccountData();
  const [isCancelled, setIsCancelled] = useState(false);
  const [mayBeSaved, setMayBeSaved] = useState(false);
  const isRequestRunningRef = useRef(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const chooseButtonRef = useRef<HTMLButtonElement>(null);
  const confirmButtonRef = useRef<HTMLButtonElement>(null);

  const file = preview.variables;
  const result = confirm.data ?? preview.data;
  const isBusy = preview.isPending || confirm.isPending;
  const hasChangesToConfirm =
    !confirm.isSuccess && Boolean(result?.newTransactions.length);
  const canCancel = hasChangesToConfirm && !mayBeSaved;

  const startRequest = (
    request: typeof preview | typeof confirm,
    sent: File,
  ) => {
    isRequestRunningRef.current = true;
    request.mutate(sent, {
      onError: (error) => {
        if (request === confirm && getImportFailure(error) === 'no-answer') {
          setMayBeSaved(true);
        }
      },
      onSettled: () => {
        isRequestRunningRef.current = false;
      },
    });
  };

  const checkFile = (chosenFile: File) => {
    if (isRequestRunningRef.current) return;
    setIsCancelled(false);
    setMayBeSaved(false);
    confirm.reset();
    startRequest(preview, chosenFile);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const chosenFile = event.target.files?.[0];
    event.target.value = '';
    if (chosenFile) checkFile(chosenFile);
  };

  const confirmImport = () => {
    if (file && !isRequestRunningRef.current) startRequest(confirm, file);
  };

  const closePreview = () => {
    if (isRequestRunningRef.current) return;
    setIsCancelled(canCancel);
    setMayBeSaved(false);
    preview.reset();
    confirm.reset();
    chooseButtonRef.current?.focus();
  };

  const failureMessages: Record<ImportFailure, string> = {
    'file-invalid': translate('profile-import-file-invalid', {
      defaultValue:
        'Choose a LifeSync JSON file, or check the dates, descriptions, categories and amounts in this one. No changes made.',
    }),
    'date-in-future': translate('profile-import-date-in-future', {
      defaultValue:
        'Dates in this file can’t be in the future. No changes made.',
    }),
    'another-currency': translate('profile-import-another-currency', {
      defaultValue:
        'Choose a file in {{currency}}. Currency conversion is unavailable. No changes made.',
      currency: user?.balanceCurrency,
    }),
    'import-failed': translate('profile-import-failed', {
      defaultValue: 'Couldn’t import this file. No changes made.',
    }),
    'no-answer': confirm.isError
      ? translate('profile-import-no-answer', {
          defaultValue:
            'No answer from LifeSync. Nothing will be added twice if you try again.',
        })
      : translate('profile-import-check-error', {
          defaultValue: 'Couldn’t check this file. No changes made.',
        }),
  };

  const renderError = (error: Error, onRetry: () => void) => {
    const failure = mayBeSaved ? 'no-answer' : getImportFailure(error);
    const canRetry = failure === 'import-failed' || failure === 'no-answer';

    return (
      <DataError
        message={failureMessages[failure]}
        onRetry={canRetry ? onRetry : undefined}
      />
    );
  };

  return (
    <>
      <p className="-mt-[13px] text-sm leading-[1.6] text-[#676b63] md:-mt-3 dark:text-muted-foreground">
        {translate('profile-import-intro', {
          defaultValue:
            'Choose a LifeSync JSON file to see which transactions will be added. Your profile and preferences stay unchanged.',
        })}
      </p>
      <input
        ref={inputRef}
        type="file"
        accept=".json,application/json"
        hidden
        onChange={handleFileChange}
      />
      <div className="mt-[22px] flex flex-col gap-x-4 gap-y-2 md:flex-row md:items-center">
        <Button
          ref={chooseButtonRef}
          aria-disabled={isBusy}
          onClick={() => !isBusy && inputRef.current?.click()}
          className={`mr-3.5 md:mr-0 ${ACTION_CLASSES}`}
        >
          <Upload
            aria-hidden="true"
            strokeWidth={1.7}
            className="size-[18px]"
          />
          {translate('profile-import-choose-button', {
            defaultValue: 'Import JSON',
          })}
        </Button>
        <div className="text-sm text-[#676b63] dark:text-muted-foreground">
          <p role="status">
            {preview.isPending &&
              translate('profile-import-checking', {
                defaultValue: 'Checking file…',
              })}
            {isCancelled && (
              <span className="sr-only">
                {translate('profile-import-cancelled', {
                  defaultValue: 'Import cancelled. No changes made.',
                })}
              </span>
            )}
          </p>
          {preview.isError &&
            file &&
            renderError(preview.error, () => {
              checkFile(file);
              chooseButtonRef.current?.focus();
            })}
        </div>
      </div>

      {file && result && (
        <ImportPreview
          key={confirm.isSuccess ? 'imported' : 'preview'}
          fileName={file.name}
          result={result}
          isImported={confirm.isSuccess}
        >
          {hasChangesToConfirm && (
            <Button
              ref={confirmButtonRef}
              aria-disabled={isBusy}
              onClick={confirmImport}
              className={ACTION_CLASSES}
            >
              {translate('profile-import-confirm-button', {
                defaultValue: 'Confirm import',
              })}
            </Button>
          )}
          <Button
            variant="link"
            aria-disabled={isBusy}
            onClick={closePreview}
            className="h-[45px] px-0 text-[15px] text-[#262d32] dark:text-foreground"
          >
            {canCancel
              ? translate('profile-cancel-button', { defaultValue: 'Cancel' })
              : translate('money-close', { defaultValue: 'Close' })}
          </Button>
          <div className="text-sm text-[#676b63] dark:text-muted-foreground">
            <p role="status">
              {confirm.isPending &&
                translate('profile-import-confirming', {
                  defaultValue: 'Adding transactions…',
                })}
            </p>
            {confirm.isError &&
              renderError(confirm.error, () => {
                confirmImport();
                confirmButtonRef.current?.focus();
              })}
          </div>
        </ImportPreview>
      )}
    </>
  );
};
