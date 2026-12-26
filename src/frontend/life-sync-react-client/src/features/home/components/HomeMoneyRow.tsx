import { Eye, EyeOff, Wallet } from 'lucide-react';
import { useId } from 'react';
import { Link } from 'react-router-dom';

import navMoneyDay from '@/assets/nav-money-day.svg';
import navMoneyNight from '@/assets/nav-money-night.svg';
import { routePaths } from '@/config/routing/routePaths';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

import { HomeBalanceValue } from './HomeBalanceValue';

type HomeMoneyRowProps = {
  formattedBalance: string | null;
  isBalanceLoading: boolean;
  isTouchPreviewOpen: boolean;
  onHoverChange: (hovered: boolean) => void;
  onFocusChange: (focused: boolean) => void;
  onToggleTouchPreview: () => void;
  onDismissPreview: () => void;
};

export const HomeMoneyRow = ({
  formattedBalance,
  isBalanceLoading,
  isTouchPreviewOpen,
  onHoverChange,
  onFocusChange,
  onToggleTouchPreview,
  onDismissPreview,
}: HomeMoneyRowProps) => {
  const { translate } = useAppTranslations();
  const { isDarkMode } = useTheme();
  const touchPreviewId = useId();

  const moneyArt = isDarkMode ? navMoneyNight : navMoneyDay;

  const moneyLabel = translate('nav-money-label', {
    defaultValue: 'Money',
  });
  const moneySubtitle = translate('home-money-subtitle', {
    defaultValue: 'Balance and recent transactions',
  });
  const balancePreviewLabel = translate('home-balance-preview-label', {
    defaultValue: 'Current balance',
  });
  const previewAria = translate('home-preview-money-aria', {
    defaultValue: 'Preview Money balance',
  });
  const hidePreviewAria = translate('home-hide-money-aria', {
    defaultValue: 'Hide Money balance',
  });

  return (
    <div className="w-full min-w-0 min-[781px]:col-start-1 min-[781px]:row-start-2 min-[781px]:self-start">
      <div
        className="flex min-w-0 items-center border-y border-border bg-transparent"
        onPointerEnter={(event) => {
          if (event.pointerType === 'mouse') {
            onHoverChange(true);
          }
        }}
        onPointerLeave={() => {
          onHoverChange(false);
        }}
        onKeyDown={(event) => {
          if (event.key === 'Escape') {
            onDismissPreview();
          }
        }}
      >
        <Link
          to={routePaths.finances.path}
          onFocus={() => onFocusChange(true)}
          onBlur={() => onFocusChange(false)}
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
            onToggleTouchPreview();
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
              <HomeBalanceValue
                formattedBalance={formattedBalance}
                isLoading={isBalanceLoading}
                className="money-value mt-1 text-[28px] leading-[1.15] font-[550] tracking-[-0.03em] text-foreground sm:text-[32px]"
              />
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
  );
};
