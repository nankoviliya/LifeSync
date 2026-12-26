import { EmptyState } from '@/components/composites/EmptyState';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { MoneyStatStrip } from '@/features/finances/components/MoneyStatStrip';
import { MoneyTransactionList } from '@/features/finances/components/MoneyTransactionList';
import { NewTransactionButtons } from '@/features/finances/transactions/components/NewTransactionButtons';
import { TransactionsFilters } from '@/features/finances/transactions/components/TransactionsFilters';
import { useTransactionsFilters } from '@/features/finances/transactions/hooks/useTransactionsFilters';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/stores/AuthProvider';

export const Finances = () => {
  const { translate } = useAppTranslations();
  const { user } = useAuth();

  const { control, filters, applyFilters, handleReset } =
    useTransactionsFilters();
  const { data, isLoading, isSuccess, isError, refetch } =
    useTransactions(filters);

  const hasTransactions = isSuccess && data && data.transactions.length > 0;

  return (
    <>
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div className="min-w-0">
          <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground md:mb-1.5 md:text-[11.5px]">
            {translate('page-money-subtitle', {
              defaultValue: 'month to date',
            })}
          </div>
          <h1 className="m-0 truncate text-[22px] font-semibold tracking-[-0.025em] md:text-[28px]">
            {translate('page-money-title', { defaultValue: 'Money' })}
          </h1>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <NewTransactionButtons />
        </div>
      </div>

      {isLoading && (
        <div className="mb-[18px] grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Skeleton key={i} className="h-[92px] rounded-xl" />
          ))}
        </div>
      )}
      {isSuccess && data && user && (
        <div className="mb-[18px]">
          <MoneyStatStrip
            incomeSummary={data.incomeSummary}
            expenseSummary={data.expenseSummary}
            balanceAmount={user.balanceAmount}
            balanceCurrency={user.balanceCurrency}
          />
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-[280px_1fr]">
        <div>
          <TransactionsFilters
            control={control}
            onFiltersApply={applyFilters}
            resetFilters={handleReset}
          />
        </div>

        <div>
          {isLoading && (
            <div className="rounded-xl border border-border bg-card p-[18px]">
              {Array.from({ length: 6 }).map((_, i) => (
                <Skeleton key={i} className="mb-3 h-10 rounded-md" />
              ))}
            </div>
          )}

          {isError && (
            <div className="rounded-xl border border-destructive/40 bg-card p-6 text-center">
              <p className="text-sm text-destructive">
                {translate('money-load-error', {
                  defaultValue: "Couldn't load your transactions.",
                })}
              </p>
              <Button
                type="button"
                variant="outline"
                className="mt-3"
                onClick={() => refetch()}
              >
                {translate('money-load-retry', { defaultValue: 'Retry' })}
              </Button>
            </div>
          )}

          {isSuccess && !hasTransactions && (
            <EmptyState
              title={translate('money-empty-title', {
                defaultValue: 'No transactions yet',
              })}
              description={translate('money-empty-description', {
                defaultValue: 'Add your first transaction to get started.',
              })}
            />
          )}

          {hasTransactions && (
            <MoneyTransactionList transactions={data.transactions} />
          )}
        </div>
      </div>
    </>
  );
};
