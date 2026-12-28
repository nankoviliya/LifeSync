import { Skeleton } from '@/components/ui/skeleton';
import { cn } from '@/lib/utils';

const BAR_CLASSES = 'h-2.5 w-[52%] rounded-full bg-foreground/10';

export const TransactionsSkeleton = () => (
  <div aria-hidden="true">
    {Array.from({ length: 4 }, (_, index) => (
      <div
        key={index}
        className="grid h-[54px] grid-cols-[24%_49%_27%] items-center border-b border-[#ddcfbb] md:grid-cols-[16%_40%_24%_20%] dark:border-border"
      >
        <Skeleton className={BAR_CLASSES} />
        <Skeleton className={cn(BAR_CLASSES, index % 2 === 1 && 'w-[72%]')} />
        <Skeleton className={cn(BAR_CLASSES, 'max-md:hidden')} />
        <Skeleton className={cn(BAR_CLASSES, 'justify-self-end')} />
      </div>
    ))}
  </div>
);
