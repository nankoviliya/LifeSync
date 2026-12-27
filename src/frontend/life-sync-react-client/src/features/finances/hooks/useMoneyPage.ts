import { useEffect, useState } from 'react';

import {
  getMonthPeriod,
  isCurrentMonth,
} from '@/features/finances/utils/period';
import { useTransactions } from '@/hooks/useTransactions';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

const SEARCH_DELAY_MS = 300;

export type TypeFilter = TransactionType | 'All';
export type CategoryFilter = ExpenseType | 'All';

const getTransactionTypes = (type: TypeFilter, category: CategoryFilter) => {
  if (category !== 'All') return [TransactionType.Expense];

  return type === 'All' ? Object.values(TransactionType) : [type];
};

export const useMoneyPage = () => {
  const [period, setPeriod] = useState(() => getMonthPeriod(new Date()));
  const [type, setType] = useState<TypeFilter>('All');
  const [category, setCategory] = useState<CategoryFilter>('All');
  const [search, setSearch] = useState('');
  const [appliedSearch, setAppliedSearch] = useState('');

  useEffect(() => {
    const timer = setTimeout(
      () => setAppliedSearch(search.trim()),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const transactionsQuery = useTransactions({
    description: appliedSearch,
    startDate: period.from,
    endDate: period.to,
    transactionTypes: getTransactionTypes(type, category),
    expenseTypes: category === 'All' ? [] : [category],
  });

  const activeFiltersCount = [type, category].filter(
    (value) => value !== 'All',
  ).length;

  const changeType = (nextType: TypeFilter) => {
    setType(nextType);
    if (nextType === TransactionType.Income) setCategory('All');
  };

  const clearFilters = () => {
    setType('All');
    setCategory('All');
  };

  const resetAll = () => {
    setPeriod(getMonthPeriod(new Date()));
    clearFilters();
    setSearch('');
    setAppliedSearch('');
  };

  return {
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
    canReset: activeFiltersCount > 0 || !isCurrentMonth(period),
    resetAll,
  };
};
