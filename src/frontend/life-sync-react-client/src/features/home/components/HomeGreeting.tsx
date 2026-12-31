import { useMemo } from 'react';

import { useAppTranslations } from '@/hooks/useAppTranslations';

import {
  DEFAULT_GREETINGS,
  formatHomeDate,
  getGreetingPeriod,
} from '../utils/homeGreeting';

type HomeGreetingProps = {
  firstName?: string;
};

export const HomeGreeting = ({ firstName }: HomeGreetingProps) => {
  const { translate, i18n } = useAppTranslations();

  const now = useMemo(() => new Date(), []);
  const greetingPeriod = getGreetingPeriod(now.getHours());
  const trimmedFirstName = firstName?.trim() || '';

  const formattedDate = useMemo(
    () => formatHomeDate(now, i18n.language),
    [now, i18n.language],
  );

  const greetingText = trimmedFirstName
    ? translate(`home-greeting-${greetingPeriod}-named`, {
        name: trimmedFirstName,
        defaultValue: DEFAULT_GREETINGS[greetingPeriod].named,
      })
    : translate(`home-greeting-${greetingPeriod}`, {
        defaultValue: DEFAULT_GREETINGS[greetingPeriod].plain,
      });

  return (
    <div className="min-w-0 min-[781px]:col-start-1 min-[781px]:row-start-1 min-[781px]:self-end min-[781px]:mb-11">
      <p className="text-[15px] font-[450] text-muted-foreground">
        {formattedDate}
      </p>
      <h1 className="mt-2.5 text-[clamp(34px,3.8vw,52px)] leading-[1.13] font-medium tracking-[-0.055em] wrap-anywhere text-foreground">
        {greetingText}
      </h1>
    </div>
  );
};
