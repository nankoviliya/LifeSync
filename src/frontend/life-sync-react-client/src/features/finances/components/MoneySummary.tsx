import navMoneyDay from '@/assets/nav-money-day.svg';
import navMoneyNight from '@/assets/nav-money-night.svg';
import { Skeleton } from '@/components/ui/skeleton';
import { formatSpentMonth, Period } from '@/features/finances/utils/period';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';
import { IExpenseSummaryData } from '@/hooks/useTransactions';
import { cn } from '@/lib/utils';
import { useAuth } from '@/stores/AuthProvider';
import { formatCurrency } from '@/utils/formatCurrency';

interface MoneySummaryProps {
  period: Period;
  expenseSummary?: IExpenseSummaryData;
  isLoading: boolean;
  isUpdating: boolean;
}

export const MoneySummary = ({
  period,
  expenseSummary,
  isLoading,
  isUpdating,
}: MoneySummaryProps) => {
  const { translate, i18n } = useAppTranslations();
  const { isDarkMode } = useTheme();
  const { user } = useAuth();

  if (!user) return null;

  const spentLabel = period.isCustom
    ? translate('money-spent-selected-dates', {
        defaultValue: 'Spent on selected dates',
      })
    : translate('money-spent-in-month', {
        defaultValue: 'Spent in {{month}}',
        month: formatSpentMonth(period, i18n.language),
      });

  // The API sends no currency when the period has no expenses.
  const spent = expenseSummary
    ? formatCurrency(
        expenseSummary.totalSpent,
        expenseSummary.currency || user.balanceCurrency,
      )
    : '—';

  return (
    <section className="relative min-h-[196px] overflow-hidden rounded-[22px] bg-[#f3e5ce] p-[18px] md:flex md:flex-col md:justify-center md:px-5 md:pr-[32%] lg:pr-[37%] lg:pl-[35px] dark:bg-surface">
      <img
        src={isDarkMode ? navMoneyNight : navMoneyDay}
        alt=""
        aria-hidden="true"
        className="absolute top-0 right-0 w-[33%] md:top-auto md:bottom-0 md:w-[30%] lg:h-full lg:w-[35%] lg:object-cover"
      />
      <h1 className="text-base leading-[21px] font-semibold text-[#6b4935] dark:text-foreground">
        {translate('money-title', { defaultValue: 'Money' })}
      </h1>
      <div className="mt-11 flex flex-wrap items-end gap-x-[18px] gap-y-[9px] md:mt-3 md:gap-x-[21px] lg:gap-x-16">
        <div>
          <p className="text-sm leading-[21px] font-medium text-[#665747] dark:text-muted-foreground">
            {translate('money-my-balance', { defaultValue: 'My balance' })}
          </p>
          <p className="mt-[3px] text-[32px] leading-[1.16] font-medium tracking-[-1.9px] wrap-anywhere md:text-[40px]">
            {formatCurrency(user.balanceAmount, user.balanceCurrency)}
          </p>
        </div>
        <div className="flex w-full flex-wrap items-baseline gap-x-2 text-sm leading-[21px] text-[#68594e] md:block md:w-auto md:pb-0.5 dark:text-muted-foreground">
          <p>{spentLabel}</p>
          <div
            className={cn(
              'text-base font-medium text-[#392d29] transition-opacity md:mt-[5px] md:text-[21px] md:leading-normal md:tracking-[-1px] lg:text-[26px] dark:text-foreground',
              isUpdating && 'opacity-60',
            )}
          >
            {isLoading ? (
              <Skeleton className="inline-block h-[1em] w-24 bg-foreground/10 align-middle" />
            ) : (
              spent
            )}
          </div>
        </div>
      </div>
    </section>
  );
};
