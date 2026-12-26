import { Eye, EyeOff, Wallet } from 'lucide-react';
import { useId, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';

import homeHouseDay from '@/assets/home-house-day.svg';
import homeHouseNight from '@/assets/home-house-night.svg';
import navMoneyDay from '@/assets/nav-money-day.svg';
import navMoneyNight from '@/assets/nav-money-night.svg';
import { Skeleton } from '@/components/ui/skeleton';
import { routePaths } from '@/config/routing/routePaths';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';
import { useAuth } from '@/stores/AuthProvider';
import { formatCurrency } from '@/utils/formatCurrency';

type GreetingPeriod = 'morning' | 'afternoon' | 'evening';

const getGreetingPeriod = (hour: number): GreetingPeriod => {
  if (hour >= 5 && hour < 12) {
    return 'morning';
  }
  if (hour >= 12 && hour < 17) {
    return 'afternoon';
  }
  return 'evening';
};

const DEFAULT_GREETINGS: Record<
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

const formatHomeDate = (date: Date, locale?: string): string => {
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

export const Home = () => {
  const { translate, i18n } = useAppTranslations();
  const { isDarkMode } = useTheme();
  const { user, isLoading } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouchPreviewOpen, setIsTouchPreviewOpen] = useState(false);
  const touchPreviewId = useId();

  const now = useMemo(() => new Date(), []);
  const greetingPeriod = getGreetingPeriod(now.getHours());
  const firstName = user?.firstName?.trim() || '';

  const formattedDate = useMemo(
    () => formatHomeDate(now, i18n.language),
    [now, i18n.language],
  );

  const greetingText = firstName
    ? translate(`home-greeting-${greetingPeriod}-named`, {
        name: firstName,
        defaultValue: DEFAULT_GREETINGS[greetingPeriod].named,
      })
    : translate(`home-greeting-${greetingPeriod}`, {
        defaultValue: DEFAULT_GREETINGS[greetingPeriod].plain,
      });

  const moneyLabel = translate('nav-money-label', {
    defaultValue: 'Money',
  });
  const moneySubtitle = translate('home-money-subtitle', {
    defaultValue: 'Balance and recent transactions',
  });
  const balancePreviewLabel = translate('home-balance-preview-label', {
    defaultValue: 'Current balance',
  });
  const balanceUnavailableText = translate('home-balance-unavailable', {
    defaultValue: 'Balance unavailable',
  });
  const previewAria = translate('home-preview-money-aria', {
    defaultValue: 'Preview Money balance',
  });
  const hidePreviewAria = translate('home-hide-money-aria', {
    defaultValue: 'Hide Money balance',
  });

  const hasValidBalance =
    user !== null &&
    typeof user.balanceAmount === 'number' &&
    Number.isFinite(user.balanceAmount) &&
    Boolean(user.balanceCurrency?.trim());

  const formattedBalance = hasValidBalance
    ? formatCurrency(user.balanceAmount, user.balanceCurrency)
    : null;

  const isDesktopPreviewVisible = isHovered || isFocused || isTouchPreviewOpen;
  const houseArt = isDarkMode ? homeHouseNight : homeHouseDay;
  const moneyArt = isDarkMode ? navMoneyNight : navMoneyDay;

  const renderBalanceValue = (className: string) => {
    if (isLoading && !user) {
      return (
        <Skeleton
          aria-hidden="true"
          className="mt-2.5 h-10 w-40 rounded-[var(--radius-md)]"
        />
      );
    }

    if (formattedBalance) {
      return <p className={className}>{formattedBalance}</p>;
    }

    return (
      <p className="mt-2.5 text-base font-normal text-muted-foreground">
        {balanceUnavailableText}
      </p>
    );
  };

  return (
    <section
      aria-label={translate('nav-home-label', { defaultValue: 'Home' })}
      className="flex flex-col gap-6 pt-5 min-[781px]:grid min-[781px]:min-h-[clamp(500px,72vh,720px)] min-[781px]:grid-cols-[42%_52%] min-[781px]:grid-rows-[auto_auto] min-[781px]:content-center min-[781px]:gap-x-[6%] min-[781px]:gap-y-0 min-[781px]:py-9"
    >
      <div className="min-w-0 min-[781px]:col-start-1 min-[781px]:row-start-1 min-[781px]:self-end min-[781px]:mb-11">
        <p className="text-[15px] font-[450] text-muted-foreground">
          {formattedDate}
        </p>
        <h1 className="mt-2.5 text-[clamp(32px,3.8vw,52px)] leading-[1.13] font-[510] tracking-[-0.045em] text-foreground">
          {greetingText}
        </h1>
      </div>

      <div className="relative h-[clamp(145px,36vw,250px)] w-full overflow-hidden rounded-[18px] bg-surface-subtle min-[781px]:col-start-2 min-[781px]:row-span-2 min-[781px]:row-start-1 min-[781px]:h-[clamp(450px,61vh,590px)] min-[781px]:self-center">
        <img
          src={houseArt}
          alt=""
          aria-hidden="true"
          className={cn(
            'block size-full object-cover object-right transition-opacity duration-200 motion-reduce:transition-none',
            isDesktopPreviewVisible && 'min-[781px]:opacity-0',
          )}
        />

        <div
          aria-hidden={!isDesktopPreviewVisible}
          data-state={isDesktopPreviewVisible ? 'open' : 'closed'}
          className={cn(
            'hidden min-[781px]:flex absolute inset-0 flex-col bg-[#f4efe5] text-foreground transition-opacity duration-200 motion-reduce:transition-none dark:bg-surface',
            isDesktopPreviewVisible
              ? 'opacity-100 pointer-events-auto'
              : 'opacity-0 pointer-events-none',
          )}
        >
          <div className="min-h-0 flex-1 overflow-hidden">
            <img
              src={moneyArt}
              alt=""
              aria-hidden="true"
              className="block size-full object-cover"
            />
          </div>
          <div className="px-7 pt-6 pb-8">
            <p className="text-[20px] leading-[1.3] font-medium tracking-[-0.02em] text-foreground">
              {balancePreviewLabel}
            </p>
            {renderBalanceValue(
              'money-value mt-2.5 text-[clamp(30px,3vw,42px)] leading-[1.15] font-[550] tracking-[-0.04em] text-foreground',
            )}
            <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
              {moneySubtitle}
            </p>
          </div>
        </div>
      </div>

      <div className="w-full min-w-0 min-[781px]:col-start-1 min-[781px]:row-start-2 min-[781px]:self-start">
        <div
          className="flex min-w-0 items-center border-y border-border bg-transparent"
          onPointerEnter={(event) => {
            if (event.pointerType === 'mouse') {
              setIsHovered(true);
            }
          }}
          onPointerLeave={() => {
            setIsHovered(false);
          }}
          onKeyDown={(event) => {
            if (event.key === 'Escape') {
              setIsHovered(false);
              setIsFocused(false);
              setIsTouchPreviewOpen(false);
            }
          }}
        >
          <Link
            to={routePaths.finances.path}
            onFocus={() => setIsFocused(true)}
            onBlur={() => setIsFocused(false)}
            className="group flex min-w-0 flex-1 items-center gap-4 bg-transparent py-3.5 text-[21px] font-[480] tracking-[-0.035em] text-foreground transition-colors outline-none hover:text-[#9a4935] focus-visible:text-[#9a4935] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:hover:text-primary dark:focus-visible:text-primary min-[781px]:gap-[22px] min-[781px]:py-4 min-[781px]:text-[26px]"
          >
            <Wallet
              aria-hidden="true"
              strokeWidth={1.6}
              className="size-6 shrink-0 text-[#a65137] transition-colors group-hover:text-current group-focus-visible:text-current dark:text-[#d89078] dark:group-hover:text-current dark:group-focus-visible:text-current min-[781px]:size-[26px]"
            />
            <span className="truncate transition-transform duration-200 group-hover:translate-x-1.5 motion-reduce:transform-none">
              {moneyLabel}
            </span>
          </Link>

          <button
            type="button"
            aria-label={isTouchPreviewOpen ? hidePreviewAria : previewAria}
            aria-pressed={isTouchPreviewOpen}
            aria-expanded={isTouchPreviewOpen}
            aria-controls={touchPreviewId}
            onClick={(event) => {
              event.stopPropagation();
              setIsTouchPreviewOpen((prev) => !prev);
            }}
            className={cn(
              'inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-[var(--radius-control)] bg-transparent text-muted-foreground transition-colors outline-none hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring min-[781px]:hidden [@media(hover:none)]:inline-flex',
              isTouchPreviewOpen && 'text-foreground',
            )}
          >
            {isTouchPreviewOpen ? (
              <EyeOff className="size-5" aria-hidden="true" strokeWidth={1.7} />
            ) : (
              <Eye className="size-5" aria-hidden="true" strokeWidth={1.7} />
            )}
          </button>
        </div>

        {isTouchPreviewOpen && (
          <div
            id={touchPreviewId}
            role="region"
            aria-label={balancePreviewLabel}
            className="mt-3 overflow-hidden rounded-[16px] border border-border bg-surface text-foreground min-[781px]:hidden"
          >
            <div className="flex items-center justify-between gap-4 p-4 sm:p-5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-medium text-muted-foreground">
                  {balancePreviewLabel}
                </p>
                {renderBalanceValue(
                  'money-value mt-1 text-[28px] leading-[1.15] font-[550] tracking-[-0.03em] text-foreground sm:text-[32px]',
                )}
                <p className="mt-1.5 text-sm text-muted-foreground">
                  {moneySubtitle}
                </p>
              </div>
              <div className="h-[76px] w-[112px] shrink-0 overflow-hidden rounded-[10px]">
                <img
                  src={moneyArt}
                  alt=""
                  aria-hidden="true"
                  className="block size-full object-cover"
                />
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
};
