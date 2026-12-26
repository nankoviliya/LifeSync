export type GreetingPeriod = 'morning' | 'afternoon' | 'evening';

export const DEFAULT_GREETINGS: Record<
  GreetingPeriod,
  { plain: string; named: string }
> = {
  morning: {
    plain: 'Good morning.',
    named: 'Good morning, {{name}}.',
  },
  afternoon: {
    plain: 'Good afternoon.',
    named: 'Good afternoon, {{name}}.',
  },
  evening: {
    plain: 'Good evening.',
    named: 'Good evening, {{name}}.',
  },
};

export const getGreetingPeriod = (hour: number): GreetingPeriod => {
  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'afternoon';
  }
  return 'evening';
};

export const formatHomeDate = (date: Date, locale?: string): string => {
  try {
    return new Intl.DateTimeFormat(locale || undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(date);
  } catch {
    return new Intl.DateTimeFormat(undefined, {
      weekday: 'long',
      month: 'long',
      day: 'numeric',
    }).format(date);
  }
};
