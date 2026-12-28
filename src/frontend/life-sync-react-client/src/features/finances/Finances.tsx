import { Search, Settings2 } from 'lucide-react';
import { useState } from 'react';

import { StateMessage } from '@/components/composites/StateMessage';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Skeleton } from '@/components/ui/skeleton';
import { AddTransaction } from '@/features/finances/components/AddTransaction';
import { MoneyFilters } from '@/features/finances/components/MoneyFilters';
import { MoneySummary } from '@/features/finances/components/MoneySummary';
import { PeriodPicker } from '@/features/finances/components/PeriodPicker';
import { TransactionsTable } from '@/features/finances/components/TransactionsTable';
import { useMoneyPage } from '@/features/finances/hooks/useMoneyPage';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';

export const Finances = () => {
  const { translate } = useAppTranslations();
  const [isFiltersOpen, setIsFiltersOpen] = useState(false);
  const {
    transactionsQuery,
    period,
    setPeriod,
    search,
    setSearch,
    type,
    changeType,
    category,
    setCategory,
    clearFilters,
    activeFiltersCount,
    canReset,
    resetAll,
  } = useMoneyPage();
  const { data, isLoading, isError, isPlaceholderData, refetch } =
    transactionsQuery;
  const hasStateMessage = isError || data?.transactions.length === 0;

  const searchLabel = translate('money-search', {
    defaultValue: 'Search transactions',
  });

  return (
    <div className="-mt-2 md:-mt-4">
      <MoneySummary
        period={period}
        expenseSummary={data?.expenseSummary}
        isLoading={isLoading}
        isUpdating={isPlaceholderData}
      />

      <div className="mt-[26px] flex min-h-10 flex-wrap items-center justify-between gap-3">
        <h2 className="text-[17px] font-semibold tracking-[-0.03em] md:text-[22px]">
          {translate('money-transactions', { defaultValue: 'Transactions' })}
          {data && (
            <span className="ml-2 text-sm font-normal tracking-normal text-muted-foreground max-md:hidden">
              {data.transactionsCount}
            </span>
          )}
        </h2>
        <AddTransaction />
      </div>

      <div className="mt-5 flex flex-wrap gap-[9px] md:flex-nowrap md:gap-3">
        <div className="w-full md:w-auto">
          <PeriodPicker period={period} onChange={setPeriod} />
        </div>
        <div className="relative min-w-0 flex-1 lg:ml-auto lg:max-w-[380px]">
          <Search
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-3.5 size-[18px] -translate-y-1/2 text-muted-foreground"
          />
          <Input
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
          className="h-[42px] has-[>svg]:px-[9px] aria-expanded:bg-accent md:has-[>svg]:px-4 dark:bg-surface"
        >
          <Settings2 aria-hidden="true" />
          {translate('money-filters', { defaultValue: 'Filters' })}
          {activeFiltersCount > 0 && (
            <Badge className="min-w-5 px-1.5">{activeFiltersCount}</Badge>
          )}
        </Button>
      </div>

      {isFiltersOpen && (
        <MoneyFilters
          type={type}
          category={category}
          onTypeChange={changeType}
          onCategoryChange={setCategory}
          onClear={clearFilters}
        />
      )}

      <div
        className={cn(
          'flex h-[84px] items-center gap-2 text-sm text-muted-foreground md:h-[66px]',
          hasStateMessage && 'border-b',
        )}
      >
        {canReset && (
          <>
            {translate('money-selected-period', {
              defaultValue: 'Selected period',
            })}
            <span aria-hidden="true">·</span>
            <Button
              variant="link"
              className="px-0 underline"
              onClick={resetAll}
            >
              {translate('money-reset-all', { defaultValue: 'Reset all' })}
            </Button>
          </>
        )}
      </div>

      {isLoading &&
        Array.from({ length: 6 }).map((_, index) => (
          <Skeleton key={index} className="mb-3 h-10" />
        ))}

      {isError && (
        <div role="alert">
          <StateMessage
            title={translate('money-load-error', {
              defaultValue: 'Couldn’t load transactions',
            })}
            description={translate('money-load-error-description', {
              defaultValue:
                'Your balance is still visible. Try loading the list again.',
            })}
            action={{
              label: translate('money-load-retry', {
                defaultValue: 'Try again',
              }),
              onClick: refetch,
            }}
          />
        </div>
      )}

      {data && (
        <div
          aria-busy={isPlaceholderData}
          className={cn(
            'transition-opacity',
            isPlaceholderData && 'opacity-60',
          )}
        >
          {data.transactions.length > 0 ? (
            <TransactionsTable transactions={data.transactions} />
          ) : (
            <StateMessage
              title={translate('money-empty-title', {
                defaultValue: 'No transactions yet',
              })}
              description={translate('money-empty-description', {
                defaultValue: 'Add your first transaction to get started.',
              })}
            />
          )}
        </div>
      )}
    </div>
  );
};
