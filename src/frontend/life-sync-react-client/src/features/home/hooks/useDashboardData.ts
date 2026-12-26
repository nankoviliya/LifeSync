import { endOfMonth, formatISO, startOfMonth } from 'date-fns';

import { useTransactions } from '@/hooks/useTransactions';
import { useAuth } from '@/stores/AuthProvider';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

export const useDashboardData = () => {
  const { user } = useAuth();
  const today = new Date();

  // Default to the current month, all types — same defaults the Money filters use.
  const { data, isLoading, isSuccess, isError, refetch } = useTransactions({
    description: null,
    startDate: formatISO(startOfMonth(today), { representation: 'date' }),
    endDate: formatISO(endOfMonth(today), { representation: 'date' }),
    expenseTypes: [ExpenseType.Needs, ExpenseType.Wants, ExpenseType.Savings],
    transactionTypes: [TransactionType.Expense, TransactionType.Income],
  });

  return { user, data, isLoading, isSuccess, isError, refetch };
};
