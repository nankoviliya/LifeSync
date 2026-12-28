import { PropsWithChildren, useEffect, useRef, useState } from 'react';

const VISIBLE_MS = 4500;

/** Stays on the page without a toast, so screen readers announce a new one. */
export const ToastRegion = ({ children }: PropsWithChildren) => (
  <div
    aria-live="polite"
    className="pointer-events-none fixed inset-x-0 bottom-[calc(clamp(14px,4vh,40px)+env(safe-area-inset-bottom))] z-40 flex justify-center"
  >
    {children}
  </div>
);

interface ToastProps {
  message: string;
  closeLabel: string;
  onClose: () => void;
}

export const Toast = ({ message, closeLabel, onClose }: ToastProps) => {
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const remainingMs = useRef(VISIBLE_MS);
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
      onFocus={() => setIsFocused(true)}
      onBlur={() => setIsFocused(false)}
      className="pointer-events-auto flex max-w-[92vw] items-center gap-3 rounded-[14px] bg-primary py-2.5 pr-3 pl-[18px] text-[15px] leading-normal text-primary-foreground dark:border dark:border-primary"
    >
      <span
        aria-hidden="true"
        className="flex w-3 shrink-0 justify-center text-xl leading-none"
      >
        ✓
      </span>
      <span>{message}</span>
      <button
        type="button"
        aria-label={closeLabel}
        onClick={onClose}
        className="size-9 shrink-0 cursor-pointer rounded-[var(--radius-control)] pt-1.5 text-xl font-semibold outline-none focus-visible:outline-2 focus-visible:outline-primary-foreground"
      >
        ×
      </button>
    </div>
  );
};
