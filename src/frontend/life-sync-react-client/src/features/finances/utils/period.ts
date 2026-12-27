import {
  endOfMonth,
  formatISO,
  isThisYear,
  parseISO,
  startOfMonth,
} from 'date-fns';

export interface Period {
  from: string;
  to: string;
  isCustom: boolean;
}

export const toIsoDate = (date: Date) =>
  formatISO(date, { representation: 'date' });

export const getMonthPeriod = (date: Date): Period => ({
  from: toIsoDate(startOfMonth(date)),
  to: toIsoDate(endOfMonth(date)),
  isCustom: false,
});

export const isCurrentMonth = ({ from, isCustom }: Period) =>
  !isCustom && from === getMonthPeriod(new Date()).from;

const createDateFormat = (
  language: string,
  options: Intl.DateTimeFormatOptions,
) =>
  // Plain `en` puts the month before the day.
  new Intl.DateTimeFormat(language === 'en' ? 'en-GB' : language, options);

export const formatPeriod = (
  { from, to, isCustom }: Period,
  language: string,
) =>
  isCustom
    ? createDateFormat(language, { dateStyle: 'medium' }).formatRange(
        parseISO(from),
        parseISO(to),
      )
    : createDateFormat(language, { month: 'long', year: 'numeric' }).format(
        parseISO(from),
      );

export const formatSpentMonth = ({ from }: Period, language: string) => {
  const month = parseISO(from);

  return createDateFormat(language, {
    month: 'long',
    year: isThisYear(month) ? undefined : 'numeric',
  }).format(month);
};

export const formatTransactionDate = (date: string, language: string) =>
  createDateFormat(language, { day: 'numeric', month: 'short' }).format(
    parseISO(date),
  );

export const getMonthsOfYear = (year: number, language: string) => {
  // Bulgarian short month names are plain numbers in Intl.
  const format = new Intl.DateTimeFormat(language, {
    month: language === 'bg' ? 'long' : 'short',
  });

  return Array.from({ length: 12 }, (_, index) => {
    const month = new Date(year, index);

    return { label: format.format(month), period: getMonthPeriod(month) };
  });
};
