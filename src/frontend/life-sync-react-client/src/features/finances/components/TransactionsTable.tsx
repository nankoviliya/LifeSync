import { formatTransactionDate } from '@/features/finances/utils/period';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { TransactionGetModel } from '@/hooks/useTransactions';
import { cn } from '@/lib/utils';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';
import { formatSignedCurrency } from '@/utils/formatCurrency';

interface TransactionsTableProps {
  transactions: TransactionGetModel[];
}

export const TransactionsTable = ({ transactions }: TransactionsTableProps) => {
  const { translate, i18n } = useAppTranslations();

  const categoryLabels = {
    [ExpenseType.Needs]: translate('money-needs', { defaultValue: 'Needs' }),
    [ExpenseType.Wants]: translate('money-wants', { defaultValue: 'Wants' }),
    [ExpenseType.Savings]: translate('money-savings', {
      defaultValue: 'Savings',
    }),
  };
  const incomeLabel = translate('money-income', { defaultValue: 'Income' });

  return (
    <table className="w-full table-fixed text-left max-md:block">
      <thead className="text-[13px] text-muted-foreground max-md:sr-only">
        <tr className="border-b border-[#e7dece] dark:border-[#333635] [&>th]:px-2.5 [&>th]:py-[9px] [&>th]:font-normal">
          <th scope="col" className="w-[15.7%]">
            {translate('money-date', { defaultValue: 'Date' })}
          </th>
          <th scope="col" className="w-[39.2%]">
            {translate('money-description', { defaultValue: 'Description' })}
          </th>
          <th scope="col" className="w-[23%]">
            {translate('money-category', { defaultValue: 'Category' })}
          </th>
          <th scope="col" className="text-right">
            {translate('money-amount', { defaultValue: 'Amount' })}
          </th>
        </tr>
      </thead>
      <tbody className="max-md:block">
        {transactions.map((transaction) => {
          const { id, date, description, amount, currency } = transaction;
          const isIncome =
            transaction.transactionType === TransactionType.Income;

          return (
            <tr
              key={id}
              className="border-b border-[#e7dece] max-md:grid max-md:grid-cols-[minmax(0,1fr)_auto] max-md:gap-x-2 max-md:gap-y-[3px] max-md:py-[11px] md:[&>td]:px-2.5 md:[&>td]:py-[13px] dark:border-[#333635]"
            >
              <td className="text-[13px] text-muted-foreground max-md:row-start-2 md:text-sm">
                {formatTransactionDate(date, i18n.language)}
              </td>
              <td className="font-medium wrap-anywhere">{description}</td>
              <td className="text-[13px] text-muted-foreground max-md:row-start-2 md:text-sm max-md:text-right">
                {isIncome
                  ? incomeLabel
                  : categoryLabels[transaction.expenseType]}
              </td>
              <td
                className={cn(
                  'text-right font-[550] max-md:col-start-2 max-md:row-start-1',
                  isIncome && 'text-[#48633e] dark:text-[#b3d6c6]',
                )}
              >
                {formatSignedCurrency(isIncome ? amount : -amount, currency)}
              </td>
            </tr>
          );
        })}
      </tbody>
    </table>
  );
};
