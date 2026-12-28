import { useState } from 'react';

import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';

interface ProfileSelectProps<TValue extends string> {
  id: string;
  label: string;
  value: TValue;
  options: { value: TValue; label: string }[];
  isLocked?: boolean;
  onChange: (value: TValue) => void;
}

export const ProfileSelect = <TValue extends string>({
  id,
  label,
  value,
  options,
  isLocked = false,
  onChange,
}: ProfileSelectProps<TValue>) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <Select
      value={value}
      open={isOpen}
      onOpenChange={(nextIsOpen) => setIsOpen(nextIsOpen && !isLocked)}
      onValueChange={(nextValue: TValue) => {
        // Typing a letter changes the value of a closed list too.
        if (!isLocked) onChange(nextValue);
      }}
    >
      <SelectTrigger
        id={id}
        variant="compact"
        aria-label={label}
        aria-disabled={isLocked}
        className="min-w-[72px] gap-0 rounded-[var(--radius-sm)] border-0 py-0 pr-[3px] pl-1 text-base hover:text-[#3b6253] data-[size=default]:h-11 aria-disabled:pointer-events-none md:text-base dark:hover:text-primary [&_svg]:size-[18px] [&_svg]:text-current"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent>
        {options.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
