import { Menu, X } from 'lucide-react';
import { useId, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';

import navHomeDay from '@/assets/nav-home-day.svg';
import navHomeNight from '@/assets/nav-home-night.svg';
import navMoneyDay from '@/assets/nav-money-day.svg';
import navMoneyNight from '@/assets/nav-money-night.svg';
import { LifeSyncLogo } from '@/components/common/LifeSyncLogo';
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';
import { routePaths } from '@/config/routing/routePaths';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useTheme } from '@/hooks/useTheme';
import { cn } from '@/lib/utils';

type NavDestinationId = 'home' | 'money';

interface NavDestination {
  id: NavDestinationId;
  path: string;
  labelKey: string;
  defaultLabel: string;
  dayArt: string;
  nightArt: string;
}

const NAV_DESTINATIONS: ReadonlyArray<NavDestination> = [
  {
    id: 'home',
    path: routePaths.home.path,
    labelKey: 'nav-home-label',
    defaultLabel: 'Home',
    dayArt: navHomeDay,
    nightArt: navHomeNight,
  },
  {
    id: 'money',
    path: routePaths.finances.path,
    labelKey: 'nav-money-label',
    defaultLabel: 'Money',
    dayArt: navMoneyDay,
    nightArt: navMoneyNight,
  },
];

const resolveActiveDestination = (
  pathname: string,
): NavDestinationId | null => {
  if (
    pathname === routePaths.finances.path ||
    pathname.startsWith(`${routePaths.finances.path}/`)
  ) {
    return 'money';
  }
  if (
    pathname === routePaths.app.path ||
    pathname === routePaths.home.path ||
    pathname.startsWith(`${routePaths.home.path}/`)
  ) {
    return 'home';
  }
  return null;
};

export const NavigationDrawer = () => {
  const { pathname } = useLocation();
  const { translate } = useAppTranslations();
  const { isDarkMode } = useTheme();
  const [open, setOpen] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const titleId = useId();

  const activeId = resolveActiveDestination(pathname);
  const openMenuAria = translate('nav-open-menu-aria', {
    defaultValue: 'Open navigation',
  });
  const closeMenuAria = translate('nav-close-menu-aria', {
    defaultValue: 'Close navigation',
  });
  const drawerTitle = translate('nav-go-to-title', {
    defaultValue: 'Go to',
  });
  const currentBadge = translate('nav-current-badge', {
    defaultValue: 'Current',
  });

  return (
    <Popover open={open} onOpenChange={setOpen} modal>
      <PopoverTrigger asChild>
        <button
          ref={triggerRef}
          type="button"
          aria-label={openMenuAria}
          aria-haspopup="dialog"
          className="inline-flex min-h-[44px] cursor-pointer items-center gap-2 rounded-[var(--radius-control)] py-1 pr-2 text-foreground transition-colors outline-none hover:text-foreground/80 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring md:gap-[13px]"
        >
          <Menu
            className="size-[18px] shrink-0 md:size-[21px]"
            aria-hidden="true"
          />
          <LifeSyncLogo className="md:text-[23px]" />
        </button>
      </PopoverTrigger>
      <PopoverContent
        side="bottom"
        align="start"
        sideOffset={6}
        aria-labelledby={titleId}
        onCloseAutoFocus={(event) => {
          event.preventDefault();
          triggerRef.current?.focus();
        }}
        className="w-[min(336px,91vw)] rounded-[20px] border border-border bg-surface-subtle px-[15px] pt-1.5 pb-[15px] text-foreground shadow-[0_12px_40px_rgba(80,54,36,0.10)] outline-none dark:shadow-[0_14px_40px_rgba(0,0,0,0.45)]"
      >
        <div className="-mr-[9px] flex h-11 items-center justify-between border-b border-[#e8dfd3] pb-[9px] pl-[5px] dark:border-border">
          <h2
            id={titleId}
            className="text-base font-semibold tracking-[-0.02em] text-foreground"
          >
            {drawerTitle}
          </h2>
          <PopoverClose asChild>
            <button
              type="button"
              aria-label={closeMenuAria}
              className="inline-flex size-9 cursor-pointer items-center justify-center rounded-[var(--radius-control)] text-[#62584e] transition-colors outline-none hover:bg-[#ece3d3] hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring dark:text-foreground dark:hover:bg-[#343635]"
            >
              <X className="size-5" aria-hidden="true" />
            </button>
          </PopoverClose>
        </div>

        <nav aria-label={drawerTitle} className="mt-3 flex flex-col gap-1">
          {NAV_DESTINATIONS.map((item) => {
            const isActive = item.id === activeId;
            const label = translate(item.labelKey, {
              defaultValue: item.defaultLabel,
            });
            return (
              <Link
                key={item.id}
                to={item.path}
                aria-current={isActive ? 'page' : undefined}
                onClick={() => setOpen(false)}
                className={cn(
                  'flex w-full items-center gap-[15px] rounded-[12px] p-2.5 text-left text-base font-semibold text-foreground transition-colors outline-none focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring',
                  isActive
                    ? 'bg-[#ece3d3] dark:bg-[#343635]'
                    : 'bg-transparent hover:bg-[#ece3d3]/65 dark:hover:bg-[#343635]/65',
                )}
              >
                <span className="h-[37px] w-[53px] shrink-0 overflow-hidden rounded-[7px]">
                  <img
                    src={isDarkMode ? item.nightArt : item.dayArt}
                    alt=""
                    aria-hidden="true"
                    className="size-full object-cover"
                  />
                </span>
                <span>{label}</span>
                {isActive && (
                  <span className="ml-auto text-xs font-semibold text-[#625f55] dark:text-[#9f9d92]">
                    {currentBadge}
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </PopoverContent>
    </Popover>
  );
};
