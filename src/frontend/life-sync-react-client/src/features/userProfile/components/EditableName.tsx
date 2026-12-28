import { Pencil } from 'lucide-react';
import { FocusEvent, KeyboardEvent, useRef, useState } from 'react';
import { flushSync } from 'react-dom';

import { Input } from '@/components/ui/input';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { cn } from '@/lib/utils';

const MAX_NAME_LENGTH = 100;

interface EditableNameProps {
  id: string;
  label: string;
  value: string;
  isLocked: boolean;
  onSave: (value: string) => void;
  onEmpty: () => void;
}

export const EditableName = ({
  id,
  label,
  value,
  isLocked,
  onSave,
  onEmpty,
}: EditableNameProps) => {
  const { translate } = useAppTranslations();
  const [isEditing, setIsEditing] = useState(false);
  const buttonRef = useRef<HTMLButtonElement>(null);

  const handleBlur = (event: FocusEvent<HTMLInputElement>) => {
    const nextValue = event.target.value.trim();
    setIsEditing(false);

    if (!nextValue) onEmpty();
    else if (nextValue !== value) onSave(nextValue);
  };

  const handleKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.nativeEvent.isComposing) return;
    if (event.key !== 'Enter' && event.key !== 'Escape') return;

    event.preventDefault();
    const input = event.currentTarget;
    if (event.key === 'Escape') input.value = value;

    // Blur is the only place that saves, so Enter can't send a second request.
    flushSync(() => input.blur());
    buttonRef.current?.focus();
  };

  return (
    <div className="relative flex w-full justify-end">
      <button
        ref={buttonRef}
        id={id}
        type="button"
        aria-label={translate('profile-edit-name-aria', {
          defaultValue: 'Edit {{label}}, {{value}}',
          label,
          value,
        })}
        aria-disabled={isLocked}
        onClick={() => {
          if (!isLocked) setIsEditing(true);
        }}
        className={cn(
          'group relative min-h-11 cursor-text rounded-[var(--radius-sm)] py-2.5 pr-[5px] pl-6 text-right underline-offset-4 outline-none hover:text-[#3b6253] hover:underline focus-visible:outline-2 focus-visible:outline-ring aria-disabled:pointer-events-none dark:hover:text-primary',
          isEditing && 'invisible',
        )}
      >
        <Pencil
          aria-hidden="true"
          className={cn(
            'absolute top-1/2 left-1 size-[13px] -translate-y-1/2 opacity-0',
            !isLocked &&
              'group-hover:opacity-60 group-focus-visible:opacity-60',
          )}
        />
        {value}
      </button>
      {isEditing && (
        <>
          <Input
            autoFocus
            variant="inline"
            aria-label={label}
            autoComplete="off"
            maxLength={MAX_NAME_LENGTH}
            defaultValue={value}
            onFocus={(event) => event.target.select()}
            onBlur={handleBlur}
            onKeyDown={handleKeyDown}
            className="absolute inset-y-0 right-0 h-full max-w-[456px] border-0 pt-0 pr-[5px] pb-0.5 pl-1 text-right font-medium focus:bg-transparent focus:outline-none focus-visible:bg-transparent focus-visible:outline-none"
          />
          <span
            aria-hidden="true"
            className="absolute right-[5px] bottom-[5px] h-px w-[calc(100%-9px)] max-w-[447px] bg-[#3b6253] dark:bg-primary"
          />
        </>
      )}
    </div>
  );
};
