import { ReactNode } from 'react';

interface AuthFieldProps {
  htmlFor: string;
  label: string;
  error?: string;
  children: ReactNode;
}

export const AuthField = ({
  htmlFor,
  label,
  error,
  children,
}: AuthFieldProps) => (
  <div className="flex flex-col gap-[5px]">
    <label htmlFor={htmlFor} className="type-label text-foreground">
      {label}
    </label>
    {children}
    {error && (
      <span
        id={`${htmlFor}-error`}
        role="alert"
        className="text-sm text-destructive"
      >
        {error}
      </span>
    )}
  </div>
);
