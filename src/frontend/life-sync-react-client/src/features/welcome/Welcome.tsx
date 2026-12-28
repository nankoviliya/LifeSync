import { Navigate, useLocation, useNavigate } from 'react-router-dom';

import { LifeSyncLogo } from '@/components/common/LifeSyncLogo';
import { routePaths } from '@/config/routing/routePaths';
import { WelcomeForm } from '@/features/welcome/components/WelcomeForm';
import { WelcomeHero } from '@/features/welcome/components/WelcomeHero';
import { WelcomeThanks } from '@/features/welcome/components/WelcomeThanks';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useAuth } from '@/stores/AuthProvider';

export const Welcome = () => {
  const { translate } = useAppTranslations();
  const { user } = useAuth();
  const { state } = useLocation();
  const navigate = useNavigate();

  if (user?.hasCompletedWelcome && !state?.showThanks)
    return <Navigate to={routePaths.home.path} replace />;

  const showThanks = () =>
    navigate(routePaths.welcome.path, {
      replace: true,
      state: { showThanks: true },
    });

  return (
    <main className="mx-auto flex min-h-dvh max-w-[1220px] flex-col justify-center bg-background px-[6vw] pt-[18px] pb-[26px] text-foreground md:py-[18px]">
      <header className="mb-[clamp(18px,3vh,40px)] leading-[1.45] md:[@media(max-height:800px)]:mb-[15px]">
        <LifeSyncLogo
          size="lg"
          weight="even"
          className="text-[21px] leading-[1.45] tracking-[-0.06em] md:text-[24px]"
        />
      </header>

      {user?.hasCompletedWelcome ? (
        <WelcomeThanks firstName={user.firstName} />
      ) : (
        <>
          <WelcomeHero
            title={translate('welcome-title', {
              defaultValue: 'Welcome to LifeSync',
            })}
            subtitle={translate('welcome-subtitle', {
              defaultValue:
                'Glad you’re here. Let’s set up your profile and your starting balance.',
            })}
          />
          <WelcomeForm onCompleted={showThanks} />
        </>
      )}
    </main>
  );
};
