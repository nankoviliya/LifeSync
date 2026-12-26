import { NavigationDrawer } from '@/components/layouts/NavigationDrawer';
import { UserMenu } from '@/components/layouts/UserMenu';

export interface AppHeaderProps {
  displayName: string;
}

export const AppHeader = ({ displayName }: AppHeaderProps) => {
  return (
    <header className="flex h-[70px] items-center justify-between gap-3 md:h-[76px]">
      <NavigationDrawer />
      <UserMenu displayName={displayName} />
    </header>
  );
};
