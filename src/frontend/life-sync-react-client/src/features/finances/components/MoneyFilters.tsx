import { useId } from 'react';

import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  CategoryFilter,
  TypeFilter,
} from '@/features/finances/hooks/useMoneyPage';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { ExpenseType, TransactionType } from '@/types/transactionTypes';

interface MoneyFiltersProps {
  type: TypeFilter;
  category: CategoryFilter;
  onTypeChange: (type: TypeFilter) => void;
  onCategoryChange: (category: CategoryFilter) => void;
  onClear?: () => void;
}

export const MoneyFilters = ({
  type,
  category,
  onTypeChange,
  onCategoryChange,
  onClear,
}: MoneyFiltersProps) => {
  const { translate } = useAppTranslations();

  const allLabel = translate('money-filter-all', { defaultValue: 'All' });

  return (
    <div className="mt-[9px] flex flex-wrap items-end gap-2.5 md:mt-4 md:gap-4">
      <FilterSelect<TypeFilter>
        label={translate('money-filter-type', { defaultValue: 'Type' })}
        value={type}
        options={{
          All: allLabel,
          [TransactionType.Income]: translate('money-income', {
            defaultValue: 'Income',
          }),
          [TransactionType.Expense]: translate('money-expense', {
            defaultValue: 'Expense',
          }),
        }}
        onChange={onTypeChange}
      />
      <FilterSelect<CategoryFilter>
        label={translate('money-category', { defaultValue: 'Category' })}
        value={category}
        options={{
          All: allLabel,
          [ExpenseType.Needs]: translate('money-needs', {
            defaultValue: 'Needs',
          }),
          [ExpenseType.Wants]: translate('money-wants', {
            defaultValue: 'Wants',
          }),
          [ExpenseType.Savings]: translate('money-savings', {
            defaultValue: 'Savings',
          }),
        }}
        onChange={onCategoryChange}
        disabled={type === TransactionType.Income}
      />
      {onClear && (
        <Button
          variant="ghost"
          className="px-2 text-primary hover:text-primary"
          onClick={onClear}
        >
          {translate('money-clear-filters', { defaultValue: 'Clear filters' })}
        </Button>
      )}
    </div>
  );
};

interface FilterSelectProps<T extends string> {
  label: string;
  value: T;
  options: Record<T, string>;
  onChange: (value: T) => void;
  disabled?: boolean;
}

const FilterSelect = <T extends string>({
  label,
  value,
  options,
  onChange,
  disabled,
}: FilterSelectProps<T>) => {
  const id = useId();

  return (
    <div className="flex flex-[1_1_105px] flex-col gap-1.5 md:max-w-[250px]">
      <label htmlFor={id} className="text-sm font-medium text-muted-foreground">
        {label}
      </label>
      <Select value={value} onValueChange={onChange} disabled={disabled}>
        <SelectTrigger
          id={id}
          className="w-full px-2.5 text-sm shadow-none md:text-sm dark:bg-surface"
        >
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {(Object.keys(options) as T[]).map((option) => (
            <SelectItem key={option} value={option}>
              {options[option]}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
};
