interface AuthFormErrorProps {
  message: string | null;
}

export const AuthFormError = ({ message }: AuthFormErrorProps) => {
  if (!message) return null;

  return (
    <div
      role="alert"
      aria-live="polite"
      className="rounded-[var(--radius-control)] border border-destructive/40 bg-destructive/5 px-3.5 py-2.5 text-sm text-destructive"
    >
      {message}
    </div>
  );
};
