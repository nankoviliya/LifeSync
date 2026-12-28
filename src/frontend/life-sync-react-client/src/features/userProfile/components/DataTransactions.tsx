import { useAppTranslations } from '@/hooks/useAppTranslations';
import {
  IExpenseTransactionGetModel,
  IIncomeTransactionGetModel,
} from '@/hooks/useTransactions';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';
import { formatSignedCurrency } from '@/utils/formatCurrency';

export type DataTransaction =
  | Omit<IExpenseTransactionGetModel, 'id'>
  | Omit<IIncomeTransactionGetModel, 'id'>;

interface DataTransactionsProps {
  label: string;
  transactions: DataTransaction[];
  isInitiallyOpen?: boolean;
}

export const DataTransactions = ({
  label,
  transactions,
  isInitiallyOpen,
}: DataTransactionsProps) => {
  const { translate } = useAppTranslations();

  const categoryLabels = {
    [ExpenseType.Needs]: translate('money-needs', { defaultValue: 'Needs' }),
    [ExpenseType.Wants]: translate('money-wants', { defaultValue: 'Wants' }),
    [ExpenseType.Savings]: translate('money-savings', {
      defaultValue: 'Savings',
    }),
  };
  const incomeLabel = translate('money-income', { defaultValue: 'Income' });

  return (
    <details open={isInitiallyOpen}>
      <summary className="cursor-pointer list-none rounded-[var(--radius-sm)] py-3 text-[15px] leading-[1.4] font-medium tracking-[-0.03em] underline-offset-4 outline-none hover:underline focus-visible:outline-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
        {label} ({transactions.length})
      </summary>
      <ul
        tabIndex={0}
        aria-label={label}
        className="mt-1 max-h-[330px] overflow-y-auto border-l-3 border-[#deded5] outline-none focus-visible:outline-2 focus-visible:outline-ring dark:border-border"
      >
        {transactions.map((transaction, index) => {
          const { date, description, amount, currency } = transaction;
          const isIncome =
            transaction.transactionType === TransactionType.Income;
          const category = isIncome
            ? incomeLabel
            : categoryLabels[transaction.expenseType];

          return (
            <li
              key={index}
              className="flex min-h-[74px] items-center justify-between gap-3 border-b [contain-intrinsic-size:auto_74px] [content-visibility:auto] border-[#deded5] py-3 pl-3 dark:border-border"
            >
              <div className="min-w-0 wrap-anywhere">
                <p className="pl-[21px] text-[15px] leading-[1.6]">
                  {description}
                </p>
                <p className="mt-[3px] text-[13px] leading-[1.6] text-[#5b594f] dark:text-[#c6c8c0]">
                  {date} · {category}
                </p>
              </div>
              <span className="shrink-0 text-sm font-semibold">
                {formatSignedCurrency(isIncome ? amount : -amount, currency)}
              </span>
            </li>
          );
        })}
      </ul>
    </details>
  );
};
