import { forwardRef, useState } from 'react';

import { Input, type InputProps } from '@/components/ui/input';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';

export const PasswordInput = forwardRef<HTMLInputElement, InputProps>(
  ({ className, ...props }, ref) => {
    const { translate } = useAppTranslations();
    const [showPassword, setShowPassword] = useState(false);

    const toggleLabel = showPassword
      ? translate('auth-password-hide', { defaultValue: 'Hide' })
      : translate('auth-password-show', { defaultValue: 'Show' });

    return (
      <div className="relative bg-transparent">
        <Input
          type={showPassword ? 'text' : 'password'}
          className={cn('pr-16', className)}
          ref={ref}
          {...props}
        />
        <button
          type="button"
          aria-pressed={showPassword}
          className="absolute inset-y-0 right-[3px] my-auto inline-flex h-8 cursor-pointer items-center rounded-[var(--radius-sm)] bg-transparent px-2.5 text-sm font-semibold text-primary transition-colors hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
          onClick={() => setShowPassword((prev) => !prev)}
        >
          {toggleLabel}
        </button>
      </div>
    );
  },
);

PasswordInput.displayName = 'PasswordInput';
