import { Download } from 'lucide-react';
import { ReactNode, useRef } from 'react';

import { Button } from '@/components/ui/button';
import { useExportAccountData } from '@/features/userProfile/components/dataExport/useExportAccountData';
import { DataFact } from '@/features/userProfile/components/DataFact';
import { DataTransactions } from '@/features/userProfile/components/DataTransactions';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import {
  ITransactionsFiltersModel,
  useTransactions,
} from '@/hooks/useTransactions';
import { useAuth } from '@/stores/AuthProvider';
import { TransactionType } from '@/types/transactionTypes';
import { formatCurrency } from '@/utils/formatCurrency';
import { getLanguageTranslation } from '@/utils/translationsUtilities';

const ALL_TRANSACTIONS: ITransactionsFiltersModel = {
  description: '',
  expenseTypes: [],
  transactionTypes: Object.values(TransactionType),
};

export const ExportAccountData = () => {
  const { user } = useAuth();
  const { translate } = useAppTranslations();
  const transactions = useTransactions(ALL_TRANSACTIONS);
  const download = useExportAccountData();
  const downloadButtonRef = useRef<HTMLButtonElement>(null);

  if (!user) return null;

  const startDownload = () => {
    if (!download.isPending) download.mutate();
  };

  return (
    <>
      <div className="rounded-[14px] bg-card px-4 pt-3.5 pb-9 text-[#262d32] md:px-[22px] md:pt-[22px] md:pb-[46px] lg:px-[30px] lg:pt-[30px] lg:pb-[52px] dark:bg-[#303333] dark:text-foreground">
        <h4 className="mb-3 text-[21px] leading-[1.6] font-semibold tracking-[-0.03em] dark:text-[#faf6eb]">
          {translate('profile-export-included-title', {
            defaultValue: 'Included in your file',
          })}
        </h4>

        <DataSection
          title={translate('profile-title', { defaultValue: 'Profile' })}
        >
          <DataFact
            label={translate('profile-first-name-label', {
              defaultValue: 'First name',
            })}
            value={user.firstName}
          />
          <DataFact
            label={translate('profile-last-name-label', {
              defaultValue: 'Last name',
            })}
            value={user.lastName}
          />
          <DataFact
            label={translate('auth-email-label', { defaultValue: 'Email' })}
            value={user.email}
          />
        </DataSection>

        <DataSection
          title={translate('profile-preferences-title', {
            defaultValue: 'Preferences',
          })}
        >
          <DataFact
            label={translate('profile-language-label', {
              defaultValue: 'Language',
            })}
            value={getLanguageTranslation(user.language.code, translate)}
          />
        </DataSection>

        <DataSection
          title={translate('money-title', { defaultValue: 'Money' })}
        >
          <DataFact
            label={translate('profile-current-balance-label', {
              defaultValue: 'Current balance',
            })}
            value={formatCurrency(user.balanceAmount, user.balanceCurrency)}
          />
          <DataFact
            label={translate('welcome-currency-label', {
              defaultValue: 'Currency',
            })}
            value={user.balanceCurrency}
          />
        </DataSection>

        <div className="pt-[15px]">
          {transactions.isError ? (
            <DataError
              message={translate('money-load-error', {
                defaultValue: 'Couldn’t load transactions',
              })}
              isRetrying={transactions.isFetching}
              onRetry={() => transactions.refetch()}
            />
          ) : transactions.data ? (
            transactions.data.transactionsCount > 0 && (
              <DataTransactions
                label={translate('profile-view-transactions', {
                  defaultValue: 'View transactions',
                })}
                transactions={transactions.data.transactions}
              />
            )
          ) : (
            <p role="status" className="py-3 text-sm text-muted-foreground">
              {translate('money-loading', {
                defaultValue: 'Loading transactions…',
              })}
            </p>
          )}
        </div>
      </div>

      <div className="mt-6 flex flex-wrap items-center gap-x-4 gap-y-2">
        <Button
          ref={downloadButtonRef}
          aria-disabled={download.isPending}
          onClick={startDownload}
          className="h-[45px] px-[18px] text-[15px] has-[>svg]:px-[18px]"
        >
          <Download
            aria-hidden="true"
            strokeWidth={1.7}
            className="size-[18px]"
          />
          {translate('profile-download-button', {
            defaultValue: 'Download JSON',
          })}
        </Button>
        <div className="text-sm text-[#676b63] dark:text-muted-foreground">
          <p role="status">
            {download.isPending &&
              translate('profile-download-preparing', {
                defaultValue: 'Preparing file…',
              })}
            {download.isSuccess &&
              translate('profile-download-started', {
                defaultValue: 'Download started. Check your downloads.',
              })}
          </p>
          {download.isError && (
            <DataError
              message={translate('profile-download-error', {
                defaultValue: "Couldn't prepare the file.",
              })}
              onRetry={() => {
                startDownload();
                downloadButtonRef.current?.focus();
              }}
            />
          )}
        </div>
      </div>
    </>
  );
};

interface DataSectionProps {
  title: string;
  children: ReactNode;
}

const DataSection = ({ title, children }: DataSectionProps) => (
  <section className="border-b border-border py-5 dark:border-[#535957]">
    <h5 className="mb-3 font-semibold tracking-[-0.025em] dark:text-[#faf6eb]">
      {title}
    </h5>
    <dl className="grid gap-5 md:grid-cols-2 md:gap-x-9">{children}</dl>
  </section>
);

interface DataErrorProps {
  message: string;
  isRetrying?: boolean;
  onRetry: () => void;
}

const DataError = ({ message, isRetrying, onRetry }: DataErrorProps) => {
  const { translate } = useAppTranslations();

  return (
    <div role="alert" className="flex flex-wrap items-center text-sm">
      <span className="mr-0.5 text-[#676b63] dark:text-muted-foreground">
        {message}
      </span>
      <Button
        variant="link"
        loading={isRetrying}
        onClick={onRetry}
        className="px-1.5 font-semibold text-[#3b6253] dark:text-foreground"
      >
        {translate('profile-retry-button', { defaultValue: 'Try again' })}
      </Button>
    </div>
  );
};
