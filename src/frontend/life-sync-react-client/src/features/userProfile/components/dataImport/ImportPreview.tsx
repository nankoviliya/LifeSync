import { ReactNode, useEffect, useRef } from 'react';

import { DataFact } from '@/features/userProfile/components/DataFact';
import { ImportResult } from '@/features/userProfile/components/dataImport/useImportAccountData';
import {
  DataTransaction,
  DataTransactions,
} from '@/features/userProfile/components/DataTransactions';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { formatCurrency, formatSignedCurrency } from '@/utils/formatCurrency';

interface ImportPreviewProps {
  fileName: string;
  result: ImportResult;
  isImported: boolean;
  children: ReactNode;
}

const sortNewestFirst = (transactions: DataTransaction[]) =>
  [...transactions].sort((a, b) => b.date.localeCompare(a.date));

export const ImportPreview = ({
  fileName,
  result,
  isImported,
  children,
}: ImportPreviewProps) => {
  const { translate } = useAppTranslations();
  const cardRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    const isEditing = document.activeElement?.matches('input, [role=dialog] *');
    if (isEditing) return;

    titleRef.current?.focus({ preventScroll: true });
    cardRef.current?.scrollIntoView({ block: 'nearest' });
  }, []);

  const { newTransactions, skippedTransactions, currency } = result;
  const newCount = newTransactions.length;
  const skippedCount = skippedTransactions.length;
  const balanceChange = result.balanceAfter - result.balanceBefore;

  const getTitle = () => {
    if (newCount > 0) {
      return isImported
        ? translate('profile-import-added', {
            defaultValue_one: '{{count}} transaction added',
            defaultValue_other: '{{count}} transactions added',
            count: newCount,
          })
        : translate('profile-import-to-add', {
            defaultValue_one: '{{count}} transaction to add',
            defaultValue_other: '{{count}} transactions to add',
            count: newCount,
          });
    }

    return skippedCount > 0
      ? translate('profile-import-nothing-new', {
          defaultValue: 'All transactions are already in Money',
        })
      : translate('profile-import-no-transactions', {
          defaultValue: 'This file has no transactions',
        });
  };

  const formatCount = (count: number) =>
    translate('profile-import-count', {
      defaultValue_one: '{{count}} transaction',
      defaultValue_other: '{{count}} transactions',
      count,
    });

  const currentBalanceLabel = translate('profile-current-balance-label', {
    defaultValue: 'Current balance',
  });
  const nowLabel = translate('profile-import-now', { defaultValue: 'Now' });

  return (
    <div
      ref={cardRef}
      className="mt-[51px] rounded-[14px] bg-card p-4 pt-[18px] text-[#262d32] md:mt-[19px] md:px-[22px] md:pt-[26px] md:pb-[22px] lg:p-[30px] lg:pt-[33px] dark:bg-[#303333] dark:text-foreground"
    >
      <p className="text-sm leading-[1.6] wrap-anywhere text-[#676b63] dark:text-muted-foreground">
        {fileName}
      </p>
      <h4
        ref={titleRef}
        tabIndex={-1}
        className="mt-3 text-[21px] leading-[1.6] font-semibold tracking-[-0.03em] outline-none dark:text-[#faf6eb]"
      >
        {getTitle()}
      </h4>

      {newCount > 0 ? (
        <>
          {!isImported && (
            <div className="mt-3 flex flex-col gap-x-4 gap-y-1 rounded-[var(--radius-md)] bg-[#dce7dc] py-[11px] pr-[26px] pl-4 text-[15px] leading-6 font-semibold text-[#1e503b] md:flex-row md:justify-between dark:bg-[#253e33] dark:text-[#c2ecd0]">
              <span>
                {translate('profile-import-to-add-total', {
                  defaultValue_one: 'To add +{{count}} transaction',
                  defaultValue_other: 'To add +{{count}} transactions',
                  count: newCount,
                })}
              </span>
              {balanceChange !== 0 && (
                <span>
                  {translate('profile-import-balance-change', {
                    defaultValue: 'Balance change {{amount}}',
                    amount: formatSignedCurrency(balanceChange, currency),
                  })}
                </span>
              )}
            </div>
          )}
          <dl className="mt-[21px] grid grid-cols-2 gap-x-2 gap-y-4 border-b border-border pb-5 md:mt-[19px] md:gap-x-9 md:gap-y-5 dark:border-[#535957]">
            <DataFact
              label={
                isImported
                  ? translate('profile-import-before', {
                      defaultValue: 'Before import',
                    })
                  : nowLabel
              }
              value={formatCount(result.countBefore)}
            />
            <DataFact
              isStrong
              label={
                isImported
                  ? nowLabel
                  : translate('profile-import-after', {
                      defaultValue: 'After import',
                    })
              }
              value={formatCount(result.countAfter)}
            />
            <DataFact
              label={
                isImported
                  ? translate('profile-import-balance-before', {
                      defaultValue: 'Previous balance',
                    })
                  : currentBalanceLabel
              }
              value={formatCurrency(result.balanceBefore, currency)}
            />
            <DataFact
              isStrong
              label={
                isImported
                  ? currentBalanceLabel
                  : translate('profile-import-balance-after', {
                      defaultValue: 'Balance after import',
                    })
              }
              value={formatCurrency(result.balanceAfter, currency)}
            />
          </dl>
        </>
      ) : (
        <p className="mt-[11px] text-[15px] leading-[1.6]">
          {translate('profile-import-unchanged', {
            defaultValue_one:
              'Your {{count}} transaction and balance of {{balance}} stay unchanged.',
            defaultValue_other:
              'Your {{count}} transactions and balance of {{balance}} stay unchanged.',
            count: result.countBefore,
            balance: formatCurrency(result.balanceBefore, currency),
          })}
        </p>
      )}

      {newCount + skippedCount > 0 && (
        <div className="pt-4">
          {newCount > 0 && (
            <DataTransactions
              isInitiallyOpen
              label={
                isImported
                  ? translate('profile-import-added-list', {
                      defaultValue: 'Added transactions',
                    })
                  : translate('profile-import-new-list', {
                      defaultValue: 'New transactions',
                    })
              }
              transactions={sortNewestFirst(newTransactions)}
            />
          )}
          {skippedCount > 0 && (
            <DataTransactions
              isInitiallyOpen
              label={translate('profile-import-skipped-list', {
                defaultValue: 'Duplicates skipped',
              })}
              transactions={sortNewestFirst(skippedTransactions)}
            />
          )}
        </div>
      )}

      <div className="mt-[26px] flex flex-wrap items-center gap-x-3.5 gap-y-2">
        {children}
      </div>
    </div>
  );
};
