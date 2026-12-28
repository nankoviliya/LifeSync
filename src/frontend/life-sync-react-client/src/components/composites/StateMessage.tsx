import { Button } from '@/components/ui/button';

interface StateMessageProps {
  title: string;
  description: string;
  action?: {
    label: string;
    onClick: () => void;
    isLoading?: boolean;
  };
}

export const StateMessage = ({
  title,
  description,
  action,
}: StateMessageProps) => (
  <div className="py-7 text-center md:py-[clamp(28px,5vh,60px)]">
    <p className="text-[21px] leading-[1.3] font-semibold tracking-[-0.03em]">
      {title}
    </p>
    <p className="mx-auto mt-[7px] max-w-[38ch] text-[15px] leading-[1.55] text-muted-foreground">
      {description}
    </p>
    {action && (
      <Button
        variant="outline"
        loading={action.isLoading}
        onClick={action.onClick}
        className="mt-[17px] h-[43px] px-5 text-[15px] text-primary hover:text-primary"
      >
        {action.label}
      </Button>
    )}
  </div>
);
