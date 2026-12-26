import { endOfMonth, formatISO, startOfMonth } from 'date-fns';
import { useState } from 'react';
import { useForm } from 'react-hook-form';

import { ITransactionsFiltersModel } from '@/hooks/useTransactions';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

export const useTransactionsFilters = () => {
  const today = new Date();
  const formDefaultValues = {
    description: '',
    startDate: formatISO(startOfMonth(today), { representation: 'date' }),
    endDate: formatISO(endOfMonth(today), { representation: 'date' }),
    expenseTypes: [ExpenseType.Needs, ExpenseType.Wants, ExpenseType.Savings],
    transactionTypes: [TransactionType.Expense, TransactionType.Income],
  };

  const [filters, setFilters] =
    useState<ITransactionsFiltersModel>(formDefaultValues);
  const { control, getValues, reset } = useForm<ITransactionsFiltersModel>({
    defaultValues: formDefaultValues,
  });

  const handleReset = async (): Promise<void> => {
    reset(formDefaultValues);
  };

  return {
    control,
    filters,
    applyFilters: () => setFilters(getValues()),
    handleReset,
  };
};
