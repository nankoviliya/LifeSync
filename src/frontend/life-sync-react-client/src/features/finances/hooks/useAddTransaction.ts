import {
  InvalidateOptions,
  useMutation,
  useQueryClient,
} from '@tanstack/react-query';
import { useController, useForm } from 'react-hook-form';

import { endpoints } from '@/config/endpoints/endpoints';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { toIsoDate } from '@/features/finances/utils/period';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { post } from '@/lib/apiClient';
import { useAuth } from '@/stores/AuthProvider';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

const MAX_DESCRIPTION_LENGTH = 500;

export interface IAddTransactionFormModel {
  type: TransactionType;
  amount: string;
  description: string;
  date: string;
  category: ExpenseType;
}

export interface SavedTransaction {
  type: TransactionType;
  amount: number;
  currency: string;
}

interface UseAddTransactionOptions {
  onSaved: (transaction: SavedTransaction) => void;
  onClose: () => void;
}

export const useAddTransaction = ({
  onSaved,
  onClose,
}: UseAddTransactionOptions) => {
  const { translate } = useAppTranslations();
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const balance = user?.balanceAmount ?? 0;
  const currency = user?.balanceCurrency ?? '';
  const today = toIsoDate(new Date());

  const {
    control,
    handleSubmit,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<IAddTransactionFormModel>({
    defaultValues: {
      type: TransactionType.Expense,
      amount: '',
      description: '',
      date: today,
      category: ExpenseType.Needs,
    },
  });

  const type = useController({
    control,
    name: 'type',
    rules: { deps: ['amount'] },
  });

  const amountError = translate('money-amount-error', {
    defaultValue: 'Enter an amount above 0.',
  });
  const amount = useController({
    control,
    name: 'amount',
    rules: {
      required: amountError,
      min: { value: 0.01, message: amountError },
      validate: (value, form) =>
        form.type === TransactionType.Income ||
        Number(value) <= balance ||
        translate('money-balance-error', {
          defaultValue: 'This is more than your balance.',
        }),
    },
  });

  const description = useController({
    control,
    name: 'description',
    rules: {
      validate: {
        required: (value) =>
          value.trim() !== '' ||
          translate('money-description-required', {
            defaultValue: 'Enter a description.',
          }),
        maxLength: (value) =>
          value.trim().length <= MAX_DESCRIPTION_LENGTH ||
          translate('money-description-too-long', {
            defaultValue: 'Use {{max}} characters or fewer.',
            max: MAX_DESCRIPTION_LENGTH,
          }),
      },
    },
  });

  const date = useController({
    control,
    name: 'date',
    rules: {
      required: translate('money-date-required', {
        defaultValue: 'Choose a date.',
      }),
      validate: (value) =>
        value <= today ||
        translate('money-date-future', {
          defaultValue: 'The date can’t be in the future.',
        }),
    },
  });

  const category = useController({ control, name: 'category' });

  const refreshAccount = (options?: InvalidateOptions) =>
    queryClient.invalidateQueries(
      { queryKey: [endpointsOptions.getUserAccountData.key] },
      options,
    );

  const refreshTransactions = () =>
    queryClient.invalidateQueries({
      queryKey: [endpointsOptions.getUserTransactions.key],
    });

  const mutation = useMutation({
    mutationFn: (form: IAddTransactionFormModel) => {
      const transaction = {
        amount: Number(form.amount),
        currency,
        date: form.date,
        description: form.description.trim(),
      };

      return form.type === TransactionType.Expense
        ? post<void, object>(endpoints.finances.addUserExpenseTransaction, {
            ...transaction,
            expenseType: form.category,
          })
        : post<void, object>(
            endpoints.finances.addUserIncomeTransaction,
            transaction,
          );
    },
    onSuccess: (_, form) => {
      onSaved({ type: form.type, amount: Number(form.amount), currency });
      refreshAccount();
      refreshTransactions();
    },
    onError: () => {
      // Without an answer the transaction may be saved. A refresh that already waits for LifeSync goes on.
      void refreshAccount({ cancelRefetch: false }).then(refreshTransactions);
    },
  });

  const onSubmit = handleSubmit((form) =>
    mutation
      .mutateAsync(form, { onSuccess: onClose })
      .catch(() => setError('root', { type: 'server' })),
  );

  return {
    fields: { type, amount, description, date, category },
    currency,
    today,
    onSubmit,
    isSubmitting,
    isSaveFailed: Boolean(errors.root),
  };
};
