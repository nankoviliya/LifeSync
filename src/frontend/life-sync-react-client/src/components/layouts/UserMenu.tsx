import { ChevronDown, LogOut, User } from 'lucide-react';
import { useNavigate } from 'react-router-dom';

import navAvatarDay from '@/assets/nav-avatar-day.svg';
import navAvatarNight from '@/assets/nav-avatar-night.svg';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { routePaths } from '@/config/routing/routePaths';
import { useLogout } from '@/hooks/auth/useLogout';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';

export interface UserMenuProps {
  displayName: string;
}

export const UserMenu = ({ displayName }: UserMenuProps) => {
  const navigate = useNavigate();
  const { translate } = useAppTranslations();
  const { isDarkMode } = useTheme();
  const { logout } = useLogout();

  const accountMenuAria = translate('nav-account-menu-aria', {
    defaultValue: 'Account menu',
  });
  const profileLabel = translate('profile-button-name', {
    defaultValue: 'Profile',
  });
  const signOutLabel = translate('nav-sign-out-label', {
    defaultValue: 'Sign out',
  });

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <button
          type="button"
          aria-label={accountMenuAria}
          className="group inline-flex min-h-[44px] cursor-pointer items-center gap-px rounded-[var(--radius-control)] py-1 pr-1 pl-1.5 text-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:gap-3"
        >
          <span className="size-10 shrink-0 overflow-hidden rounded-full ring-2 ring-surface shadow-[0_0_0_3px_var(--border)]">
            <img
              src={isDarkMode ? navAvatarNight : navAvatarDay}
              alt=""
              aria-hidden="true"
              className="size-full object-cover"
            />
          </span>
          {displayName && (
            <span className="hidden max-w-[180px] truncate text-[15px] font-semibold tracking-[-0.02em] text-foreground underline-offset-4 group-hover:underline md:inline">
              {displayName}
            </span>
          )}
          <ChevronDown
            className="size-4 shrink-0 text-muted-foreground transition-transform duration-150 group-data-[state=open]:rotate-180"
            aria-hidden="true"
          />
        </button>
      </DropdownMenuTrigger>
      <DropdownMenuContent
        align="end"
        sideOffset={8}
        className="w-[min(218px,90vw)] rounded-[16px] border border-border bg-surface-subtle p-1.5 text-foreground shadow-[0_12px_36px_rgba(70,48,30,0.12)] dark:shadow-[0_14px_36px_rgba(0,0,0,0.45)]"
      >
        <DropdownMenuItem
          onSelect={() => navigate(routePaths.userProfile.path)}
          className="cursor-pointer gap-3 rounded-[10px] px-3.5 py-2.5 text-[15px] font-medium text-foreground focus:bg-[#ece3d3] focus:text-foreground dark:focus:bg-[#343635] [&_svg]:size-[18px] [&_svg]:text-foreground/80"
        >
          <User aria-hidden="true" />
          <span>{profileLabel}</span>
        </DropdownMenuItem>
        <DropdownMenuSeparator className="mx-2.5 my-1 bg-border" />
        <DropdownMenuItem
          variant="destructive"
          onSelect={() => logout()}
          className="cursor-pointer gap-3 rounded-[10px] px-3.5 py-2.5 text-[15px] font-medium [&_svg]:size-[18px]"
        >
          <LogOut aria-hidden="true" />
          <span>{signOutLabel}</span>
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
