import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const lifeSyncLogoVariants = cva(
  'inline-block font-sans leading-none tracking-[-1.1px] text-foreground select-none',
  {
    variants: {
      size: {
        sm: 'text-base',
        md: 'text-[20px]',
        lg: 'text-[24px]',
      },
      weight: {
        split: 'font-medium [&>b]:font-bold',
        even: 'font-semibold [&>b]:font-semibold',
      },
    },
    defaultVariants: {
      size: 'md',
      weight: 'split',
    },
  },
);

export interface LifeSyncLogoProps
  extends React.ComponentProps<'span'>,
    VariantProps<typeof lifeSyncLogoVariants> {}

const LifeSyncLogo = React.forwardRef<HTMLSpanElement, LifeSyncLogoProps>(
  ({ className, size = 'md', weight, ...props }, ref) => (
    <span
      ref={ref}
      data-slot="lifesync-logo"
      data-size={size}
      className={cn(lifeSyncLogoVariants({ size, weight, className }))}
      {...props}
    >
      Life<b>Sync</b>
    </span>
  ),
);
LifeSyncLogo.displayName = 'LifeSyncLogo';

export { LifeSyncLogo, lifeSyncLogoVariants };
