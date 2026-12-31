import { Search } from 'lucide-react';
import { useRef, useState } from 'react';

import { StateMessage } from '@/components/composites/StateMessage';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { StatusBanner } from '@/components/ui/status-banner';
import { Toast, ToastRegion } from '@/components/ui/toast';
import { AddTransaction } from '@/features/finances/components/AddTransaction';
import { MoneyFilters } from '@/features/finances/components/MoneyFilters';
import { MoneySummary } from '@/features/finances/components/MoneySummary';
import { PeriodPicker } from '@/features/finances/components/PeriodPicker';
import { TransactionsSkeleton } from '@/features/finances/components/TransactionsSkeleton';
import { TransactionsTable } from '@/features/finances/components/TransactionsTable';
import { useMoneyPage } from '@/features/finances/hooks/useMoneyPage';
import { formatPeriod, isCurrentMonth } from '@/features/finances/utils/period';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';
import { TransactionType } from '@/types/transactionTypes';
import { formatCurrency } from '@/utils/formatCurrency';

export const Finances = () => {
  const { translate, i18n } = useAppTranslations();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const searchRef = useRef<HTMLInputElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const {
    data,
    listState,
    isFetching,
    isUpdating,
    isRefreshFailed,
    refetch,
    period,
    setPeriod,
    search,
    setSearch,
    type,
    changeType,
    category,
    setCategory,
    clearFilters,
    clearSearchAndFilters,
    activeFiltersCount,
    canReset,
    shownSearch,
    currentMonth,
    showCurrentMonth,
    resetAll,
    savedNotice,
    showSavedNotice,
    dismissSavedNotice,
  } = useMoneyPage();

  const searchLabel = translate('money-search', {
    defaultValue: 'Search transactions',
  });
  const loadErrorLabel = translate('money-load-error', {
    defaultValue: 'Couldn’t load transactions',
  });
  const retryLabel = translate('money-load-retry', {
    defaultValue: 'Try again',
  });
  const savedAmount =
    savedNotice && formatCurrency(savedNotice.amount, savedNotice.currency);

  // The buttons that call this disappear, so the focus needs a place to go.
  const focusList = () => listRef.current?.focus({ preventScroll: true });

  const retryLoading = () => {
    refetch();
    focusList();
  };

  return (
    <div>
      <MoneySummary
        period={period}
        expenseSummary={data?.expenseSummary}
        isLoading={listState === 'loading'}
        isUpdating={isUpdating}
      />

      <div className="mt-[26px] flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.7px] md:text-[22px]">
          {translate('money-transactions', { defaultValue: 'Transactions' })}
          {data && (
            <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground max-md:hidden">
              {data.transactionsCount}
            </span>
          )}
        </h2>
        <AddTransaction onSaved={showSavedNotice} />
      </div>

      {listState !== 'empty-account' && (
        <fieldset
          disabled={listState === 'loading' || listState === 'load-error'}
          className="min-w-0 disabled:pointer-events-none disabled:opacity-55 [&:disabled_:disabled]:opacity-100"
        >
          <div className="mt-5 flex flex-wrap gap-[9px] md:flex-nowrap md:gap-3">
            <div className="w-full md:w-auto">
              <PeriodPicker period={period} onChange={setPeriod} />
            </div>
            <div className="relative min-w-0 flex-1 lg:ml-auto lg:max-w-[380px]">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute top-1/2 left-[13px] size-[18px] -translate-y-1/2 text-muted-foreground"
              />
              <Input
                ref={searchRef}
                type="search"
                aria-label={searchLabel}
                placeholder={searchLabel}
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                className="h-[42px] pl-10 shadow-none placeholder:text-[#757575] dark:bg-surface dark:placeholder:text-[#bfbbb2]"
              />
            </div>
            <Button
              variant="outline"
              aria-expanded={isFiltersOpen}
              onClick={() => setIsFiltersOpen(!isFiltersOpen)}
              className="h-[42px] gap-[9px] has-[>svg]:px-[9px] aria-expanded:bg-accent md:has-[>svg]:px-4 dark:border-transparent dark:bg-surface"
            >
              <FiltersIcon />
              {translate('money-filters', { defaultValue: 'Filters' })}
              {activeFiltersCount > 0 && ` (${activeFiltersCount})`}
            </Button>
          </div>

          {isFiltersOpen && (
            <MoneyFilters
              type={type}
              category={category}
              onTypeChange={changeType}
              onCategoryChange={setCategory}
              onClear={listState === 'no-matches' ? undefined : clearFilters}
            />
          )}

          <div className="h-[85px] pt-[25px] md:h-[67px] md:pt-2">
            {canReset && (
              <div className="flex items-center gap-5 text-sm text-muted-foreground">
                <span className="truncate">
                  {shownSearch ||
                    translate('money-selected-period', {
                      defaultValue: 'Selected period',
                    })}
                </span>
                <Button
                  variant="link"
                  className="h-[39px] px-0 text-[#265040] dark:text-foreground"
                  onClick={() => {
                    resetAll();
                    focusList();
                  }}
                >
                  {translate('money-reset-all', { defaultValue: 'Reset all' })}
                </Button>
              </div>
            )}
          </div>
        </fieldset>
      )}

      {isRefreshFailed && (
        <StatusBanner
          variant="error"
          className="mb-3"
          message={loadErrorLabel}
          onRetry={retryLoading}
          retryLabel={retryLabel}
        />
      )}

      <div
        ref={listRef}
        tabIndex={-1}
        aria-busy={isUpdating}
        className={cn(
          'transition-opacity outline-none',
          listState !== 'rows' &&
            'border-t border-[#ddcfbb] dark:border-border',
          listState === 'empty-account' && 'mt-5',
          isUpdating && 'opacity-60',
        )}
      >
        <div role="status">
          {listState === 'loading' && (
            <>
              <p className="py-3.5 text-[15px] leading-[1.55] text-muted-foreground">
                {translate('money-loading', {
                  defaultValue: 'Loading transactions…',
                })}
              </p>
              <TransactionsSkeleton />
            </>
          )}

          {listState === 'empty-account' && (
            <StateMessage
              title={translate('money-empty-title', {
                defaultValue: 'No transactions yet',
              })}
              description={translate('money-empty-description', {
                defaultValue: 'Add an expense or income to start your history.',
              })}
            />
          )}

          {listState === 'empty-period' && (
            <StateMessage
              title={translate('money-empty-period-title', {
                defaultValue: 'No transactions in this period',
              })}
              description={translate('money-empty-period-description', {
                defaultValue: 'Choose another month or date range.',
              })}
              action={
                isCurrentMonth(period)
                  ? undefined
                  : {
                      label: translate('money-show-month', {
                        defaultValue: 'Show {{month}}',
                        month: formatPeriod(currentMonth, i18n.language),
                      }),
                      onClick: () => {
                        showCurrentMonth();
                        focusList();
                      },
                    }
              }
            />
          )}

          {listState === 'no-matches' && (
            <StateMessage
              title={translate('money-no-matches-title', {
                defaultValue: 'No matches',
              })}
              description={translate('money-no-matches-description', {
                defaultValue: 'Try another search or clear the filters.',
              })}
              action={{
                label: translate('money-clear-filters', {
                  defaultValue: 'Clear filters',
                }),
                onClick: () => {
                  clearSearchAndFilters();
                  searchRef.current?.focus();
                },
              }}
            />
          )}
        </div>

        {listState === 'load-error' && (
          <div role="alert">
            <StateMessage
              title={loadErrorLabel}
              description={translate('money-load-error-description', {
                defaultValue:
                  'Your balance is still visible. Try loading the list again.',
              })}
              action={{
                label: retryLabel,
                onClick: retryLoading,
                isLoading: isFetching,
              }}
            />
          </div>
        )}

        {listState === 'rows' && data && (
          <TransactionsTable transactions={data.transactions} />
        )}
      </div>

      <ToastRegion>
        {savedNotice && (
          <Toast
            key={savedNotice.id}
            message={
              savedNotice.type === TransactionType.Expense
                ? translate('money-expense-added', {
                    defaultValue: 'Expense added · {{amount}}',
                    amount: savedAmount,
                  })
                : translate('money-income-added', {
                    defaultValue: 'Income added · {{amount}}',
                    amount: savedAmount,
                  })
            }
            closeLabel={translate('money-close', { defaultValue: 'Close' })}
            onClose={dismissSavedNotice}
          />
        )}
      </ToastRegion>
    </div>
  );
};

const FiltersIcon = () => (
  <svg
    aria-hidden="true"
    viewBox="0 0 24 24"
    fill="none"
    stroke="currentColor"
    strokeWidth="1.7"
    strokeLinecap="round"
    className="size-[17px]"
  >
    <path d="M3 7h3m5 0h10M3 17h10m5 0h3" />
    <circle cx="8.5" cy="7" r="2.5" />
    <circle cx="15.5" cy="17" r="2.5" />
  </svg>
);
