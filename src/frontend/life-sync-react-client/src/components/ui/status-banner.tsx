import { cva, type VariantProps } from 'class-variance-authority';
import { AlertCircle, CheckCircle2, Info, X } from 'lucide-react';
import * as React from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const statusBannerVariants = cva(
  'flex flex-wrap items-center justify-between gap-3 rounded-[var(--radius-control)] border bg-surface px-3.5 py-2.5 text-sm leading-5 text-foreground shadow-xs',
  {
    variants: {
      variant: {
        info: 'border-border',
        success: 'border-success/35',
        error: 'border-destructive/45',
      },
    },
    defaultVariants: {
      variant: 'info',
    },
  },
);

const STATUS_ICONS = {
  info: {
    Icon: Info,
    className: 'text-muted-foreground',
  },
  success: {
    Icon: CheckCircle2,
    className: 'text-success',
  },
  error: {
    Icon: AlertCircle,
    className: 'text-destructive',
  },
} as const;

export interface StatusBannerProps
  extends Omit<React.ComponentProps<'div'>, 'children'>,
    VariantProps<typeof statusBannerVariants> {
  message?: React.ReactNode;
  children?: React.ReactNode;
  onUndo?: () => void;
  undoLabel?: string;
  onRetry?: () => void;
  retryLabel?: string;
  onDismiss?: () => void;
  dismissLabel?: string;
}

const StatusBanner = React.forwardRef<HTMLDivElement, StatusBannerProps>(
  (
    {
      className,
      variant = 'info',
      message,
      children,
      onUndo,
      undoLabel = 'Undo',
      onRetry,
      retryLabel = 'Try again',
      onDismiss,
      dismissLabel = 'Dismiss',
      role,
      'aria-live': ariaLive,
      ...props
    },
    ref,
  ) => {
    const resolvedVariant = variant ?? 'info';
    const { Icon, className: iconClassName } = STATUS_ICONS[resolvedVariant];
    const resolvedRole =
      role ?? (resolvedVariant === 'error' ? 'alert' : 'status');
    const resolvedAriaLive =
      ariaLive ?? (resolvedVariant === 'error' ? 'assertive' : 'polite');
    const content = message ?? children;
    const hasActions = Boolean(onUndo || onRetry || onDismiss);

    return (
      <div
        ref={ref}
        data-slot="status-banner"
        data-variant={resolvedVariant}
        role={resolvedRole}
        aria-live={resolvedAriaLive}
        aria-atomic="true"
        className={cn(
          statusBannerVariants({ variant: resolvedVariant, className }),
        )}
        {...props}
      >
        <div className="flex min-w-0 flex-1 items-center gap-2.5">
          <Icon
            data-slot="status-banner-icon"
            className={cn('size-4 shrink-0', iconClassName)}
            aria-hidden="true"
          />
          <div className="min-w-0 flex-1 font-normal">{content}</div>
        </div>
        {hasActions && (
          <div className="flex shrink-0 items-center gap-1.5">
            {onUndo && (
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="h-8 px-2.5 underline underline-offset-4"
                onClick={onUndo}
              >
                {undoLabel}
              </Button>
            )}
            {onRetry && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="h-8 px-2.5"
                onClick={onRetry}
              >
                {retryLabel}
              </Button>
            )}
            {onDismiss && (
              <Button
                type="button"
                variant="ghost"
                size="icon-sm"
                aria-label={dismissLabel}
                onClick={onDismiss}
              >
                <X className="size-4" aria-hidden="true" />
              </Button>
            )}
          </div>
        )}
      </div>
    );
  },
);
StatusBanner.displayName = 'StatusBanner';

export { StatusBanner, statusBannerVariants };
