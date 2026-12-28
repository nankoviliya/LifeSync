import { ReactNode } from 'react';
import { UseControllerReturn } from 'react-hook-form';

import { Button } from '@/components/ui/button';
import { DialogClose } from '@/components/ui/dialog';
import { Input, InputProps } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { StatusBanner } from '@/components/ui/status-banner';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  IAddTransactionFormModel,
  SavedTransaction,
  useAddTransaction,
} from '@/features/finances/hooks/useAddTransaction';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

interface AddTransactionFormProps {
  onSaved: (transaction: SavedTransaction) => void;
  onClose: () => void;
}

export const AddTransactionForm = ({
  onSaved,
  onClose,
}: AddTransactionFormProps) => {
  const { translate } = useAppTranslations();
  const { fields, currency, today, onSubmit, isSubmitting, isSaveFailed } =
    useAddTransaction({ onSaved, onClose });

  const type = fields.type.field.value;
  const isExpense = type === TransactionType.Expense;

  const typeOptions = [
    {
      value: TransactionType.Expense,
      label: translate('money-expense', { defaultValue: 'Expense' }),
    },
    {
      value: TransactionType.Income,
      label: translate('money-income', { defaultValue: 'Income' }),
    },
  ];

  return (
    <form noValidate onSubmit={onSubmit} className="flex min-h-0 flex-col">
      <Tabs
        value={type}
        onValueChange={fields.type.field.onChange}
        className="min-h-0 gap-[11px] overflow-y-auto px-[18px] pb-1 md:gap-3.5 md:px-6"
      >
        <TabsList className="w-full shrink-0 rounded-[var(--radius-control)] border border-input bg-[#f0e7db] p-0.5 group-data-[orientation=horizontal]/tabs:h-[46px] md:group-data-[orientation=horizontal]/tabs:h-10 dark:bg-input-surface">
          {typeOptions.map(({ value, label }) => (
            <TabsTrigger
              key={value}
              value={value}
              className="h-full cursor-pointer border-0 text-foreground data-[state=active]:bg-primary data-[state=active]:text-primary-foreground dark:text-foreground dark:data-[state=active]:bg-primary dark:data-[state=active]:text-primary-foreground"
            >
              {label}
            </TabsTrigger>
          ))}
        </TabsList>
        <TabsContent
          value={type}
          tabIndex={-1}
          className="flex flex-col gap-[11px] md:gap-3.5"
        >
          <TextField
            label={translate('money-amount-in', {
              defaultValue: 'Amount in {{currency}}',
              currency,
            })}
            controller={fields.amount}
            type="number"
            inputMode="decimal"
            min="0.01"
            step="0.01"
          />
          <TextField
            label={translate('money-description', {
              defaultValue: 'Description',
            })}
            controller={fields.description}
            autoComplete="off"
          />
          <div
            className={cn(
              'grid gap-2.5 md:gap-3.5',
              isExpense && 'grid-cols-[1.28fr_1fr] md:grid-cols-2',
            )}
          >
            <TextField
              label={translate('money-date', { defaultValue: 'Date' })}
              controller={fields.date}
              type="date"
              max={today}
            />
            {isExpense && <CategoryField controller={fields.category} />}
          </div>
        </TabsContent>
      </Tabs>

      {isSaveFailed && (
        <StatusBanner
          variant="error"
          className="mx-[18px] mt-3 md:mx-6"
          message={translate('money-save-error', {
            defaultValue: 'We couldn’t save the transaction. Please try again.',
          })}
        />
      )}

      <div className="flex shrink-0 gap-2.5 px-[18px] pt-4 pb-[21px] md:justify-end md:px-6 md:pt-3.5">
        <DialogClose asChild>
          <Button
            type="button"
            variant="outline"
            className="h-11 text-[15px] max-md:flex-1 md:h-10"
          >
            {translate('money-cancel', { defaultValue: 'Cancel' })}
          </Button>
        </DialogClose>
        <Button
          type="submit"
          loading={isSubmitting}
          className="h-11 text-[15px] shadow-none max-md:flex-1 md:h-10 md:min-w-[94px]"
        >
          {translate('money-save', { defaultValue: 'Save' })}
        </Button>
      </div>
    </form>
  );
};

const CONTROL_CLASSES =
  'h-11 w-full px-2.5 shadow-none data-[size=default]:h-11 md:h-10 md:data-[size=default]:h-10';

interface FieldLayoutProps {
  id: string;
  label: string;
  error?: string;
  children: ReactNode;
}

const FieldLayout = ({ id, label, error, children }: FieldLayoutProps) => (
  <div className="flex min-w-0 flex-col gap-1">
    <label htmlFor={id} className="text-sm font-medium">
      {label}
    </label>
    {children}
    {error && (
      <span
        id={`${id}-error`}
        role="alert"
        className="text-sm text-destructive"
      >
        {error}
      </span>
    )}
  </div>
);

interface TextFieldProps
  extends Pick<
    InputProps,
    'type' | 'inputMode' | 'min' | 'max' | 'step' | 'autoComplete'
  > {
  label: string;
  controller: UseControllerReturn<
    IAddTransactionFormModel,
    'amount' | 'description' | 'date'
  >;
}

const TextField = ({
  label,
  controller: { field, fieldState },
  ...inputProps
}: TextFieldProps) => {
  const id = `transaction-${field.name}`;

  return (
    <FieldLayout id={id} label={label} error={fieldState.error?.message}>
      <Input
        id={id}
        required
        className={cn(CONTROL_CLASSES, inputProps.type === 'date' && 'block')}
        aria-invalid={fieldState.invalid}
        aria-describedby={fieldState.invalid ? `${id}-error` : undefined}
        {...inputProps}
        {...field}
      />
    </FieldLayout>
  );
};

interface CategoryFieldProps {
  controller: UseControllerReturn<IAddTransactionFormModel, 'category'>;
}

const CategoryField = ({ controller: { field } }: CategoryFieldProps) => {
  const { translate } = useAppTranslations();
  const id = `transaction-${field.name}`;

  const options = [
    {
      value: ExpenseType.Needs,
      label: translate('money-needs', { defaultValue: 'Needs' }),
    },
    {
      value: ExpenseType.Wants,
      label: translate('money-wants', { defaultValue: 'Wants' }),
    },
    {
      value: ExpenseType.Savings,
      label: translate('money-savings', { defaultValue: 'Savings' }),
    },
  ];

  return (
    <FieldLayout
      id={id}
      label={translate('money-category', { defaultValue: 'Category' })}
    >
      <Select value={field.value} onValueChange={field.onChange}>
        <SelectTrigger
          id={id}
          ref={field.ref}
          onBlur={field.onBlur}
          className={cn(CONTROL_CLASSES, '[&_svg]:size-5 [&_svg]:text-current')}
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map(({ value, label }) => (
            <SelectItem key={value} value={value}>
              {label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </FieldLayout>
  );
};
