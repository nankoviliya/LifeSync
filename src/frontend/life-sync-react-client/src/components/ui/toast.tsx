import { PropsWithChildren, useEffect, useRef, useState } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

const VISIBLE_MS = 4500;

interface ToastRegionProps extends PropsWithChildren {
  className?: string;
}

/** Stays on the page without a toast, so screen readers announce a new one. */
export const ToastRegion = ({ className, children }: ToastRegionProps) => (
  <div
    aria-live="polite"
    className={cn(
      'pointer-events-none fixed inset-x-0 bottom-[calc(clamp(14px,4vh,40px)+env(safe-area-inset-bottom))] z-40 flex justify-center',
      className,
    )}
  >
    {children}
  </div>
);

interface ToastProps {
  message: string;
  onClose: () => void;
  visibleMs?: number;
  /** Adds the check mark and the close button. */
  closeLabel?: string;
  action?: { label: string; onClick: () => void };
}

export const Toast = ({
  message,
  onClose,
  visibleMs = VISIBLE_MS,
  closeLabel,
  action,
}: ToastProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const remainingMs = useRef(visibleMs);
  const previousFocusRef = useRef<HTMLElement | null>(null);
  const isPaused = isHovered || isFocused;

  useEffect(() => {
    if (isPaused) return;

    const startedAt = Date.now();
    const timer = setTimeout(onClose, remainingMs.current);

    return () => {
      clearTimeout(timer);
      remainingMs.current -= Date.now() - startedAt;
    };
  }, [isPaused, onClose]);

  return (
    <div
      onPointerEnter={() => setIsHovered(true)}
      onPointerLeave={() => setIsHovered(false)}
      onFocus={({ currentTarget, relatedTarget }) => {
        setIsFocused(true);
        if (!currentTarget.contains(relatedTarget))
          previousFocusRef.current = relatedTarget as HTMLElement | null;
      }}
      onBlur={() => setIsFocused(false)}
      className={cn(
        'pointer-events-auto flex max-w-[92vw] items-center rounded-[14px] bg-primary pl-[18px] text-primary-foreground',
        closeLabel
          ? 'gap-3 py-2.5 pr-3 text-[15px] dark:border dark:border-primary'
          : 'min-h-[63px] gap-1 pt-2 pr-5 pb-3 text-sm',
      )}
    >
      {closeLabel && (
        <span
          aria-hidden="true"
          className="flex w-3 shrink-0 justify-center text-xl leading-none"
        >
          ✓
        </span>
      )}
      <span>{message}</span>
      {action && (
        <Button
          variant="link"
          onClick={action.onClick}
          className="px-2 font-semibold text-primary-foreground focus-visible:outline-primary-foreground"
        >
          {action.label}
        </Button>
      )}
      {closeLabel && (
        <button
          type="button"
          aria-label={closeLabel}
          onClick={() => {
            previousFocusRef.current?.focus({ preventScroll: true });
            onClose();
          }}
          className="size-9 shrink-0 cursor-pointer rounded-[var(--radius-control)] pt-1.5 text-xl font-semibold outline-none focus-visible:outline-2 focus-visible:outline-primary-foreground"
        >
          ×
        </button>
      )}
    </div>
  );
};
