import { ReactNode } from 'react';

import { cn } from '@/lib/utils';

interface WelcomeSectionProps {
  step: string;
  title: string;
  isPrimary?: boolean;
  children: ReactNode;
}

export const WelcomeSection = ({
  step,
  title,
  isPrimary = false,
  children,
}: WelcomeSectionProps) => (
  <section className="relative grid gap-[11px] pb-[25px] pl-[42px] md:grid-cols-3 md:gap-x-[18px] md:gap-y-[19px] md:pb-[38px] md:pl-[60px] lg:gap-x-[30px] md:[@media(max-height:800px)]:gap-y-[9px] md:[@media(max-height:800px)]:pb-[21px]">
    <span
      aria-hidden="true"
      className={cn(
        'absolute top-0 left-0 grid size-[30px] place-items-center rounded-full text-xs font-semibold md:-top-0.5 md:size-9 md:text-sm',
        isPrimary
          ? 'bg-primary text-primary-foreground'
          : 'bg-[#EFF1E8] text-[#5A705E] dark:bg-[#373938] dark:text-[#BFBBB2]',
      )}
    >
      {step}
    </span>
    <h2 className="m-0 text-[19px] leading-[1.45] font-medium tracking-[-0.03em] text-[#243B32] md:col-span-3 md:text-[21px] dark:text-foreground">
      {title}
    </h2>
    {children}
  </section>
);
