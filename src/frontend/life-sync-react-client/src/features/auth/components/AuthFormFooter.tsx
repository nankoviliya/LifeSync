import { Link } from 'react-router-dom';

interface AuthFormFooterProps {
  question: string;
  linkLabel: string;
  to: string;
}

export const AuthFormFooter = ({
  question,
  linkLabel,
  to,
}: AuthFormFooterProps) => (
  <p className="m-0 text-center text-sm leading-[18px] text-muted-foreground">
    {question}{' '}
    <Link
      to={to}
      className="font-semibold text-primary hover:underline focus-visible:rounded-[var(--radius-xs)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
    >
      {linkLabel}
    </Link>
  </p>
);
