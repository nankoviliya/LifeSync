import { Outlet } from 'react-router-dom';

import { LifeSyncLogo } from '@/components/common/LifeSyncLogo';
import { AuthPanorama } from '@/components/layouts/AuthPanorama';

export const AuthShell = () => {
  return (
    <div className="min-h-dvh w-full bg-background text-foreground">
      <main className="mx-auto flex min-h-dvh w-[min(100%-36px,400px)] flex-col justify-center py-4 min-[651px]:w-[min(86%,550px)] min-[651px]:py-6 min-[951px]:grid min-[951px]:w-[min(1140px,91%)] min-[951px]:grid-cols-[52%_38%] min-[951px]:grid-rows-[auto_auto] min-[951px]:content-center min-[951px]:items-center min-[951px]:gap-x-[10%] min-[951px]:py-6">
        <header className="mb-[15px] flex h-[27px] items-center min-[951px]:col-start-2 min-[951px]:row-start-1 min-[951px]:-mt-0.5 min-[951px]:mb-[34px] min-[951px]:h-[30px] min-[951px]:self-start">
          <LifeSyncLogo
            size="lg"
            className="text-[21px] min-[951px]:text-[23px]"
          />
        </header>

        <AuthPanorama />

        <section
          data-testid="auth-form-panel"
          className="w-full min-w-0 pb-[31px] min-[951px]:col-start-2 min-[951px]:pb-[7px] min-[951px]:row-start-2 min-[951px]:max-w-[400px]"
        >
          <Outlet />
        </section>
      </main>
    </div>
  );
};
