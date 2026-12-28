import { addMonths, getYear, parseISO } from 'date-fns';
import { ChevronDown, ChevronLeft, ChevronRight } from 'lucide-react';
import { FormEvent, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import {
  Popover,
  PopoverAnchor,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import {
  formatPeriod,
  getMonthPeriod,
  getMonthsOfYear,
  Period,
} from '@/features/finances/utils/period';
import { useAppTranslations } from '@/hooks/useAppTranslations';

interface PeriodPickerProps {
  period: Period;
  onChange: (period: Period) => void;
}

export const PeriodPicker = ({ period, onChange }: PeriodPickerProps) => {
  const { translate, i18n } = useAppTranslations();
  const [isOpen, setIsOpen] = useState(false);

  const shiftMonth = (months: number) =>
    onChange(getMonthPeriod(addMonths(parseISO(period.from), months)));

  const selectPeriod = (nextPeriod: Period) => {
    onChange(nextPeriod);
    setIsOpen(false);
  };

  return (
    <Popover open={isOpen} onOpenChange={setIsOpen} modal>
      <PopoverAnchor asChild>
        <div className="flex h-[42px] items-center rounded-[var(--radius-control)] border border-border md:min-w-[225px] dark:border-transparent dark:bg-surface">
          {!period.isCustom && (
            <ArrowButton
              direction="previous"
              label={translate('money-previous-month', {
                defaultValue: 'Previous month',
              })}
              onClick={() => shiftMonth(-1)}
            />
          )}
          <PopoverTrigger asChild>
            <Button
              variant="ghost"
              className="h-full flex-1 text-primary has-[>svg]:px-2 dark:hover:text-primary"
            >
              <span className="inline-block first-letter:uppercase">
                {formatPeriod(period, i18n.language)}
              </span>
              <ChevronDown
                className="text-muted-foreground"
                aria-hidden="true"
              />
            </Button>
          </PopoverTrigger>
          {!period.isCustom && (
            <ArrowButton
              direction="next"
              label={translate('money-next-month', {
                defaultValue: 'Next month',
              })}
              onClick={() => shiftMonth(1)}
            />
          )}
        </div>
      </PopoverAnchor>
      <PopoverContent
        align="start"
        sideOffset={6}
        aria-label={translate('money-choose-period', {
          defaultValue: 'Choose a period',
        })}
        className="max-h-(--radix-popover-content-available-height) w-[min(330px,91vw)] overflow-y-auto rounded-[14px] bg-input-surface p-3.5 shadow-lg dark:bg-popover"
      >
        <PeriodOptions period={period} onSelect={selectPeriod} />
      </PopoverContent>
    </Popover>
  );
};

interface PeriodOptionsProps {
  period: Period;
  onSelect: (period: Period) => void;
}

const PeriodOptions = ({ period, onSelect }: PeriodOptionsProps) => {
  const { translate, i18n } = useAppTranslations();
  const [year, setYear] = useState(() => getYear(parseISO(period.from)));
  const [isChoosingDates, setIsChoosingDates] = useState(period.isCustom);

  const selectThisMonth = () => onSelect(getMonthPeriod(new Date()));

  if (isChoosingDates)
    return (
      <CustomDatesForm
        period={period}
        onApply={onSelect}
        onShowMonths={() => setIsChoosingDates(false)}
        onThisMonth={selectThisMonth}
      />
    );

  return (
    <>
      <div className="flex items-center justify-between">
        <ArrowButton
          direction="previous"
          label={translate('money-previous-year', {
            defaultValue: 'Previous year',
          })}
          onClick={() => setYear(year - 1)}
        />
        <span aria-live="polite" className="font-semibold">
          {year}
        </span>
        <ArrowButton
          direction="next"
          label={translate('money-next-year', {
            defaultValue: 'Next year',
          })}
          onClick={() => setYear(year + 1)}
        />
      </div>
      <div className="grid grid-cols-3 gap-1">
        {getMonthsOfYear(year, i18n.language).map((month) => {
          const isSelected =
            !period.isCustom && month.period.from === period.from;

          return (
            <Button
              key={month.period.from}
              variant={isSelected ? 'primary' : 'ghost'}
              aria-pressed={isSelected}
              className="h-[37px] px-1 shadow-none"
              onClick={() => onSelect(month.period)}
            >
              <span className="inline-block first-letter:uppercase">
                {month.label}
              </span>
            </Button>
          );
        })}
      </div>
      <div className="mt-2 flex flex-col gap-0.5 border-t border-input pt-1 text-[#285442] dark:text-foreground">
        <Button
          variant="ghost"
          className="text-inherit"
          onClick={() => setIsChoosingDates(true)}
        >
          {translate('money-custom-dates', { defaultValue: 'Custom dates…' })}
        </Button>
        <Button
          variant="ghost"
          className="text-inherit"
          onClick={selectThisMonth}
        >
          {translate('money-this-month', { defaultValue: 'This month' })}
        </Button>
      </div>
    </>
  );
};

interface CustomDatesFormProps {
  period: Period;
  onApply: (period: Period) => void;
  onShowMonths: () => void;
  onThisMonth: () => void;
}

const CustomDatesForm = ({
  period,
  onApply,
  onShowMonths,
  onThisMonth,
}: CustomDatesFormProps) => {
  const { translate } = useAppTranslations();
  const [from, setFrom] = useState(period.from);
  const [to, setTo] = useState(period.to);
  const [hasError, setHasError] = useState(false);

  const applyDates = (event: FormEvent) => {
    event.preventDefault();

    if (!from || !to || from > to) {
      setHasError(true);
      return;
    }

    onApply({ from, to, isCustom: true });
  };

  const dateFields = [
    {
      id: 'money-from',
      label: translate('money-date-from', { defaultValue: 'From' }),
      value: from,
      onChange: setFrom,
    },
    {
      id: 'money-to',
      label: translate('money-date-to', { defaultValue: 'To' }),
      value: to,
      onChange: setTo,
    },
  ];

  return (
    <form noValidate onSubmit={applyDates} className="flex flex-col gap-3">
      {dateFields.map(({ id, label, value, onChange }) => (
        <div key={id} className="flex flex-col gap-1.5">
          <label htmlFor={id} className="text-sm">
            {label}
          </label>
          <Input
            id={id}
            type="date"
            max="9999-12-31"
            className="block px-2.5 text-sm shadow-none md:text-sm"
            value={value}
            aria-invalid={hasError}
            aria-describedby={hasError ? 'money-dates-error' : undefined}
            onChange={(event) => {
              onChange(event.target.value);
              setHasError(false);
            }}
          />
        </div>
      ))}
      {hasError && (
        <p
          id="money-dates-error"
          role="alert"
          className="text-sm text-destructive"
        >
          {translate('money-dates-error', {
            defaultValue: 'Choose both dates. From can’t be after To.',
          })}
        </p>
      )}
      <div className="flex flex-wrap items-center justify-between gap-1">
        <Button
          type="button"
          variant="ghost"
          className="px-2.5"
          onClick={onShowMonths}
        >
          {translate('money-months', { defaultValue: 'Months' })}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="px-2.5"
          onClick={onThisMonth}
        >
          {translate('money-this-month', { defaultValue: 'This month' })}
        </Button>
        <Button type="submit" className="px-2.5">
          {translate('money-apply', { defaultValue: 'Apply' })}
        </Button>
      </div>
    </form>
  );
};

interface ArrowButtonProps {
  direction: 'previous' | 'next';
  label: string;
  onClick: () => void;
}

const ArrowButton = ({ direction, label, onClick }: ArrowButtonProps) => {
  const Icon = direction === 'previous' ? ChevronLeft : ChevronRight;

  return (
    <Button variant="ghost" size="icon" aria-label={label} onClick={onClick}>
      <Icon className="size-5" strokeWidth={2.75} aria-hidden="true" />
    </Button>
  );
};
