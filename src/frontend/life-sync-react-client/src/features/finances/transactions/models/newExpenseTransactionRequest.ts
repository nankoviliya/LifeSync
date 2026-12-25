import { ExpenseType } from '@/types/transactionTypes';

export interface INewExpenseTransactionRequest {
  amount: number;
  currency: string;
  date: string;
  description: string;
  expenseType: ExpenseType;
}
