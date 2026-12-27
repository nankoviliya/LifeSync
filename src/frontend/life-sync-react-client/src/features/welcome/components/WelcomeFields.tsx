import { ReactNode } from 'react';
import { Control, useController, UseControllerProps } from 'react-hook-form';

import { Input, InputProps } from '@/components/ui/input';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { IWelcomeFormModel } from '@/features/welcome/hooks/useCompleteWelcome';
import { cn } from '@/lib/utils';

const CONTROL_CLASSES =
  'h-11 w-full bg-input-surface-page px-[9px] shadow-none text-[#283930] placeholder:text-[#757575] md:h-12 md:px-[15px] md:[@media(max-height:800px)]:h-11 dark:text-foreground dark:placeholder:text-[#BFBBB2]';

interface FieldLayoutProps {
  id: string;
  label: string;
  error?: string;
  className?: string;
  children: ReactNode;
}

const FieldLayout = ({
  id,
  label,
  error,
  className,
  children,
}: FieldLayoutProps) => (
  <div
    className={cn(
      'grid grid-cols-[1fr_1.35fr] items-center gap-x-1.5 gap-y-1 md:flex md:min-w-0 md:flex-col md:items-stretch md:gap-2',
      className,
    )}
  >
    <label
      htmlFor={id}
      className="text-sm leading-[1.45] font-medium text-[#37463D] dark:text-foreground"
    >
      {label}
    </label>
    {children}
    {error && (
      <span
        id={`${id}-error`}
        role="alert"
        className="col-start-2 text-sm text-destructive"
      >
        {error}
      </span>
    )}
  </div>
);

type TextFieldName = 'firstName' | 'lastName' | 'startingBalance';

interface WelcomeTextFieldProps
  extends Pick<
    InputProps,
    | 'type'
    | 'inputMode'
    | 'min'
    | 'step'
    | 'maxLength'
    | 'autoComplete'
    | 'placeholder'
  > {
  control: Control<IWelcomeFormModel>;
  name: TextFieldName;
  label: string;
  rules: UseControllerProps<IWelcomeFormModel, TextFieldName>['rules'];
  className?: string;
}

export const WelcomeTextField = ({
  control,
  name,
  label,
  rules,
  className,
  ...inputProps
}: WelcomeTextFieldProps) => {
  const { field, fieldState } = useController({ control, name, rules });
  const id = `welcome-${name}`;

  return (
    <FieldLayout
      id={id}
      label={label}
      error={fieldState.error?.message}
      className={className}
    >
      <Input
        id={id}
        required
        className={cn(
          CONTROL_CLASSES,
          inputProps.type === 'number' && 'tabular-nums',
        )}
        aria-invalid={fieldState.invalid}
        aria-describedby={fieldState.invalid ? `${id}-error` : undefined}
        {...inputProps}
        {...field}
      />
    </FieldLayout>
  );
};

interface WelcomeSelectFieldProps {
  control: Control<IWelcomeFormModel>;
  name: 'languageId' | 'currency';
  label: string;
  options: { value: string; label: string }[];
}

export const WelcomeSelectField = ({
  control,
  name,
  label,
  options,
}: WelcomeSelectFieldProps) => {
  const { field } = useController({ control, name });
  const id = `welcome-${name}`;

  return (
    <FieldLayout id={id} label={label}>
      <Select
        value={field.value}
        onValueChange={field.onChange}
        disabled={options.length === 0}
      >
        <SelectTrigger
          id={id}
          ref={field.ref}
          onBlur={field.onBlur}
          className={cn(
            CONTROL_CLASSES,
            'pr-[3px] data-[size=default]:h-11 md:pr-[3px] md:data-[size=default]:h-12 md:[@media(max-height:800px)]:data-[size=default]:h-11 [&_svg]:size-5 [&_svg]:text-current',
          )}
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
    </FieldLayout>
  );
};
