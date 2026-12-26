import { cva, type VariantProps } from 'class-variance-authority';
import * as React from 'react';

import { cn } from '@/lib/utils';

const inputVariants = cva(
  'flex h-10 w-full min-w-0 rounded-[var(--radius-control)] px-3 py-1 text-base md:text-base font-normal text-foreground placeholder:text-muted-foreground selection:bg-primary selection:text-primary-foreground file:text-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium transition-[color,background-color,border-color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-2 aria-invalid:ring-destructive/25 dark:aria-invalid:ring-destructive/40 [&::-webkit-inner-spin-button]:appearance-none [&::-webkit-outer-spin-button]:appearance-none [appearance:textfield]',
  {
    variants: {
      variant: {
        standard:
          'border border-input bg-input-surface shadow-xs focus-visible:border-ring focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
        inline:
          'border border-transparent bg-transparent shadow-none hover:border-input/60 focus:border-ring focus:bg-input-surface focus:outline-2 focus:outline-offset-2 focus:outline-ring focus-visible:border-ring focus-visible:bg-input-surface focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
      },
    },
    defaultVariants: {
      variant: 'standard',
    },
  },
);

export interface InputProps
  extends React.ComponentProps<'input'>,
    VariantProps<typeof inputVariants> {}

const Input = React.forwardRef<HTMLInputElement, InputProps>(
  ({ className, type, variant = 'standard', ...props }, ref) => {
    return (
      <input
        ref={ref}
        type={type}
        data-slot="input"
        data-variant={variant}
        className={cn(inputVariants({ variant, className }))}
        {...props}
      />
    );
  },
);
Input.displayName = 'Input';

export { Input, inputVariants };
