import { Skeleton } from '@/components/ui/skeleton';
import { useAppTranslations } from '@/hooks/useAppTranslations';

type HomeBalanceValueProps = {
  formattedBalance: string | null;
  isLoading: boolean;
  className: string;
};

export const HomeBalanceValue = ({
  formattedBalance,
  isLoading,
  className,
}: HomeBalanceValueProps) => {
  const { translate } = useAppTranslations();

  if (isLoading) {
    return (
      <Skeleton
        aria-hidden="true"
        className="mt-2.5 h-10 w-40 rounded-[var(--radius-md)]"
      />
    );
  }

  if (formattedBalance) {
    return <p className={`${className} wrap-anywhere`}>{formattedBalance}</p>;
  }

  return (
    <p className="mt-2.5 text-base font-normal text-muted-foreground">
      {translate('home-balance-unavailable', {
        defaultValue: 'Balance unavailable',
      })}
    </p>
  );
};
