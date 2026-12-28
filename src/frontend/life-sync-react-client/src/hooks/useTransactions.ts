import { keepPreviousData, useQuery } from '@tanstack/react-query';

import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { get } from '@/lib/apiClient';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

export interface ITransactionsFiltersModel {
  description: string;
  startDate?: string;
  endDate?: string;
  expenseTypes: ExpenseType[];
  transactionTypes: TransactionType[];
}

interface ITransactionGetModelBase {
  id: string;
  amount: number;
  currency: string;
  date: string;
  description: string;
}

export interface IExpenseTransactionGetModel extends ITransactionGetModelBase {
  transactionType: TransactionType.Expense;
  expenseType: ExpenseType;
}

export interface IIncomeTransactionGetModel extends ITransactionGetModelBase {
  transactionType: TransactionType.Income;
}

export type TransactionGetModel =
  | IExpenseTransactionGetModel
  | IIncomeTransactionGetModel;

export interface IExpenseSummaryData {
  totalSpent: number;
  totalSpentOnNeeds: number;
  totalSpentOnWants: number;
  totalSpentOnSavings: number;
  currency: string;
}

export interface IIncomeSummaryData {
  totalIncome: number;
  currency: string;
}

export interface ITransactionsGetModel {
  transactions: TransactionGetModel[];
  expenseSummary: IExpenseSummaryData;
  incomeSummary: IIncomeSummaryData;
  transactionsCount: number;
}

export interface ITransactionsListModel extends ITransactionsGetModel {
  filters: ITransactionsFiltersModel;
  isAccountEmpty: boolean;
}

export const hasSearchOrFilters = ({
  description,
  expenseTypes,
  transactionTypes,
}: ITransactionsFiltersModel) =>
  description !== '' ||
  expenseTypes.length > 0 ||
  transactionTypes.length < Object.values(TransactionType).length;

const getTransactions = (filters: ITransactionsFiltersModel) =>
  get<ITransactionsGetModel>(endpointsOptions.getUserTransactions.endpoint, {
    params: filters,
  });

const isAccountEmpty = async (filters: ITransactionsFiltersModel) => {
  const { transactionsCount } = await getTransactions({
    ...filters,
    startDate: undefined,
    endDate: undefined,
  });

  return transactionsCount === 0;
};

const getTransactionsList = async (
  filters: ITransactionsFiltersModel,
): Promise<ITransactionsListModel> => {
  const response = await getTransactions(filters);
  const isPeriodEmpty =
    response.transactionsCount === 0 && !hasSearchOrFilters(filters);

  return {
    ...response,
    filters,
    isAccountEmpty: isPeriodEmpty && (await isAccountEmpty(filters)),
  };
};

export const useTransactions = (filters: ITransactionsFiltersModel) =>
  useQuery({
    queryKey: [endpointsOptions.getUserTransactions.key, filters],
    queryFn: () => getTransactionsList(filters),
    // An empty account has no controls to load the list again, so check it on every visit.
    staleTime: ({ state }) => (state.data?.isAccountEmpty ? 0 : 86_400_000),
    placeholderData: keepPreviousData,
  });
