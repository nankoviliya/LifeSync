import { Button } from '@/components/ui/button';
import { useAppTranslations } from '@/hooks/useAppTranslations';

interface DataErrorProps {
  message: string;
  isRetrying?: boolean;
  onRetry?: () => void;
}

export const DataError = ({ message, isRetrying, onRetry }: DataErrorProps) => {
  const { translate } = useAppTranslations();

  return (
    <div role="alert" className="flex flex-wrap items-center text-sm">
      <span className="mr-0.5 text-[#676b63] dark:text-muted-foreground">
        {message}
      </span>
      {onRetry && (
        <Button
          variant="link"
          loading={isRetrying}
          onClick={onRetry}
          className="px-1.5 font-semibold text-[#3b6253] dark:text-foreground"
        >
          {translate('profile-retry-button', { defaultValue: 'Try again' })}
        </Button>
      )}
    </div>
  );
};
