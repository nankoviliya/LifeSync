import { useEffect, useState } from 'react';

import { SavedTransaction } from '@/features/finances/hooks/useAddTransaction';
import {
  getMonthPeriod,
  isCurrentMonth,
} from '@/features/finances/utils/period';
import { hasSearchOrFilters, useTransactions } from '@/hooks/useTransactions';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

const SEARCH_DELAY_MS = 300;

export type TypeFilter = TransactionType | 'All';
export type CategoryFilter = ExpenseType | 'All';

interface SavedNotice extends SavedTransaction {
  id: number;
}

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
  const [savedNotice, setSavedNotice] = useState<SavedNotice | null>(null);

  useEffect(() => {
    const timer = setTimeout(
      () => setAppliedSearch(search.trim()),
      SEARCH_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [search]);

  const {
    data: loadedData,
    dataUpdatedAt,
    errorUpdateCount,
    isError,
    isFetching,
    isPlaceholderData,
    refetch,
  } = useTransactions({
    description: appliedSearch,
    startDate: period.from,
    endDate: period.to,
    transactionTypes: getTransactionTypes(type, category),
    expenseTypes: category === 'All' ? [] : [category],
  });

  const activeFiltersCount = [type, category].filter(
    (value) => value !== 'All',
  ).length;

  // `isError` turns false during a retry; this stays true until rows arrive.
  const hasNeverLoaded = dataUpdatedAt === 0 && errorUpdateCount > 0;
  const data = hasNeverLoaded ? undefined : loadedData;

  const getListState = () => {
    if (hasNeverLoaded) return 'load-error';
    if (!data) return 'loading';
    if (data.transactions.length > 0) return 'rows';

    // Old rows stay on screen during a request, so ask what they were loaded with.
    if (hasSearchOrFilters(data.filters)) return 'no-matches';

    return data.isAccountEmpty ? 'empty-account' : 'empty-period';
  };
  const listState = getListState();

  const changeType = (nextType: TypeFilter) => {
    setType(nextType);
    if (nextType === TransactionType.Income) setCategory('All');
  };

  const clearFilters = () => {
    setType('All');
    setCategory('All');
  };

  const clearSearchAndFilters = () => {
    clearFilters();
    setSearch('');
    setAppliedSearch('');
  };

  const currentMonth = getMonthPeriod(new Date());
  const showCurrentMonth = () => setPeriod(currentMonth);

  const resetAll = () => {
    showCurrentMonth();
    clearSearchAndFilters();
  };

  // A new id makes screen readers announce an equal message again.
  const showSavedNotice = (transaction: SavedTransaction) =>
    setSavedNotice((previous) => ({
      ...transaction,
      id: (previous?.id ?? 0) + 1,
    }));

  return {
    data,
    listState,
    isFetching,
    isUpdating: isPlaceholderData && !hasNeverLoaded,
    isRefreshFailed: isError && data !== undefined,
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
    canReset:
      listState === 'no-matches' ||
      activeFiltersCount > 0 ||
      !isCurrentMonth(period),
    shownSearch: data?.filters.description,
    currentMonth,
    showCurrentMonth,
    resetAll,
    savedNotice,
    showSavedNotice,
    dismissSavedNotice: () => setSavedNotice(null),
  };
};
