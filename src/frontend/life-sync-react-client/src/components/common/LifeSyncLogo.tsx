import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const lifeSyncLogoVariants = cva(
  'inline-flex items-center font-sans font-semibold leading-none tracking-[-0.04em] text-foreground select-none',
  {
    variants: {
      size: {
        sm: 'text-base',
        md: 'text-[20px]',
        lg: 'text-[24px]',
      },
    },
    defaultVariants: {
      size: 'md',
    },
  },
);

export interface LifeSyncLogoProps
  extends React.ComponentProps<'span'>,
    VariantProps<typeof lifeSyncLogoVariants> {}

const LifeSyncLogo = React.forwardRef<HTMLSpanElement, LifeSyncLogoProps>(
  ({ className, size = 'md', ...props }, ref) => (
    <span
      ref={ref}
      data-slot="lifesync-logo"
      data-size={size}
      className={cn(lifeSyncLogoVariants({ size, className }))}
      {...props}
    >
      LifeSync
    </span>
  ),
);
LifeSyncLogo.displayName = 'LifeSyncLogo';

export { LifeSyncLogo, lifeSyncLogoVariants };
