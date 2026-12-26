import homeHouseDay from '@/assets/home-house-day.svg';
import homeHouseNight from '@/assets/home-house-night.svg';
import navMoneyDay from '@/assets/nav-money-day.svg';
import navMoneyNight from '@/assets/nav-money-night.svg';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

import { HomeBalanceValue } from './HomeBalanceValue';

type HomeVisualStageProps = {
  isDesktopPreviewVisible: boolean;
  formattedBalance: string | null;
  isBalanceLoading: boolean;
};

export const HomeVisualStage = ({
  isDesktopPreviewVisible,
  formattedBalance,
  isBalanceLoading,
}: HomeVisualStageProps) => {
  const { translate } = useAppTranslations();
  const { isDarkMode } = useTheme();

  const houseArt = isDarkMode ? homeHouseNight : homeHouseDay;
  const moneyArt = isDarkMode ? navMoneyNight : navMoneyDay;

  const balancePreviewLabel = translate('home-balance-preview-label', {
    defaultValue: 'Current balance',
  });
  const moneySubtitle = translate('home-money-subtitle', {
    defaultValue: 'Balance and recent transactions',
  });

  return (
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
          <HomeBalanceValue
            formattedBalance={formattedBalance}
            isLoading={isBalanceLoading}
            className="money-value mt-2.5 text-[clamp(30px,3vw,42px)] leading-[1.15] font-[550] tracking-[-0.04em] text-foreground"
          />
          <p className="mt-4 border-t border-border pt-3 text-sm text-muted-foreground">
            {moneySubtitle}
          </p>
        </div>
      </div>
    </div>
  );
};
