import { useState } from 'react';

import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useAuth } from '@/stores/AuthProvider';
import { formatCurrency } from '@/utils/formatCurrency';

import { HomeGreeting } from './components/HomeGreeting';
import { HomeMoneyRow } from './components/HomeMoneyRow';
import { HomeVisualStage } from './components/HomeVisualStage';

export const Home = () => {
  const { translate } = useAppTranslations();
  const { user, isLoading } = useAuth();
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [isTouchPreviewOpen, setIsTouchPreviewOpen] = useState(false);

  const hasValidBalance =
    user !== null &&
    typeof user.balanceAmount === 'number' &&
    Number.isFinite(user.balanceAmount) &&
    Boolean(user.balanceCurrency?.trim());

  const formattedBalance = hasValidBalance
    ? formatCurrency(user.balanceAmount, user.balanceCurrency)
    : null;

  const isBalanceLoading = isLoading && !user;
  const isDesktopPreviewVisible = isHovered || isFocused || isTouchPreviewOpen;

  const handleDismissPreview = () => {
    setIsHovered(false);
    setIsFocused(false);
    setIsTouchPreviewOpen(false);
  };

  return (
    <section
      aria-label={translate('nav-home-label', { defaultValue: 'Home' })}
      className="flex flex-col gap-6 pt-5 min-[781px]:grid min-[781px]:min-h-[clamp(500px,72vh,720px)] min-[781px]:grid-cols-[42%_52%] min-[781px]:grid-rows-[auto_auto] min-[781px]:content-center min-[781px]:gap-x-[6%] min-[781px]:gap-y-0 min-[781px]:pt-[46px] min-[781px]:pb-9"
    >
      <HomeGreeting firstName={user?.firstName} />

      <HomeVisualStage
        isDesktopPreviewVisible={isDesktopPreviewVisible}
        formattedBalance={formattedBalance}
        isBalanceLoading={isBalanceLoading}
      />

      <HomeMoneyRow
        formattedBalance={formattedBalance}
        isBalanceLoading={isBalanceLoading}
        isTouchPreviewOpen={isTouchPreviewOpen}
        onHoverChange={setIsHovered}
        onFocusChange={setIsFocused}
        onToggleTouchPreview={() => setIsTouchPreviewOpen((prev) => !prev)}
        onDismissPreview={handleDismissPreview}
      />
    </section>
  );
};
