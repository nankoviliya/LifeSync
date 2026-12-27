import { keepPreviousData } from '@tanstack/react-query';

import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { useReadQuery } from '@/hooks/api/useReadQuery';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

export interface ITransactionsFiltersModel {
  description: string;
  startDate: string;
  endDate: string;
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

export const useTransactions = (filters: ITransactionsFiltersModel) =>
  useReadQuery<ITransactionsGetModel>({
    endpoint: endpointsOptions.getUserTransactions.endpoint,
    queryKey: [endpointsOptions.getUserTransactions.key, filters],
    config: { params: filters },
    staleTime: 86_400_000,
    placeholderData: keepPreviousData,
  });
