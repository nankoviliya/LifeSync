import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

import { routePaths } from '@/config/routing/routePaths';
import { WelcomeHero } from '@/features/welcome/components/WelcomeHero';
import { useAppTranslations } from '@/hooks/useAppTranslations';

const REDIRECT_DELAY_MS = 1850;

interface WelcomeThanksProps {
  firstName: string;
}

export const WelcomeThanks = ({ firstName }: WelcomeThanksProps) => {
  const { translate } = useAppTranslations();
  const navigate = useNavigate();

  useEffect(() => {
    const timer = setTimeout(
      () => navigate(routePaths.home.path, { replace: true }),
      REDIRECT_DELAY_MS,
    );
    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div role="status">
      <WelcomeHero
        className="md:h-[clamp(300px,54vh,490px)] md:[@media(max-height:800px)]:h-[clamp(300px,54vh,490px)]"
        title={translate('welcome-thanks-title', {
          defaultValue: 'Thank you, {{name}}!',
          name: firstName,
        })}
        subtitle={translate('welcome-thanks-subtitle', {
          defaultValue: 'You’re all set. Taking you home…',
        })}
      />
    </div>
  );
};
