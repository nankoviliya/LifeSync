import { Download, LucideIcon, Upload } from 'lucide-react';
import { ReactNode, useId, useState } from 'react';

import { ExportAccountData } from '@/features/userProfile/components/dataExport/ExportAccountData';
import { ImportAccountData } from '@/features/userProfile/components/dataImport/ImportAccountData';
import { useAppTranslations } from '@/hooks/useAppTranslations';

type DataAction = 'export' | 'import';

export const YourData = () => {
  const { translate } = useAppTranslations();
  const [openAction, setOpenAction] = useState<DataAction | null>(null);

  const getToggleProps = (action: DataAction) => ({
    isOpen: openAction === action,
    onToggle: () => setOpenAction(openAction === action ? null : action),
  });

  return (
    <section className="mt-[37px]">
      <h2 className="mb-[7px] text-[21px] leading-7 font-semibold tracking-[-0.03em]">
        {translate('profile-your-data-title', { defaultValue: 'Your data' })}
      </h2>
      <DataRow
        Icon={Download}
        title={translate('profile-export-title', {
          defaultValue: 'Export data',
        })}
        description={translate('profile-export-description', {
          defaultValue: 'Download your profile and transactions.',
        })}
        {...getToggleProps('export')}
      >
        <ExportAccountData />
      </DataRow>
      <DataRow
        Icon={Upload}
        title={translate('profile-import-title', {
          defaultValue: 'Import data',
        })}
        description={translate('profile-import-description', {
          defaultValue: 'Review and add data from a file.',
        })}
        {...getToggleProps('import')}
      >
        <ImportAccountData />
      </DataRow>
    </section>
  );
};

interface DataRowProps {
  Icon: LucideIcon;
  title: string;
  description: string;
  isOpen: boolean;
  onToggle: () => void;
  children: ReactNode;
}

const DataRow = ({
  Icon,
  title,
  description,
  isOpen,
  onToggle,
  children,
}: DataRowProps) => {
  const panelId = useId();

  return (
    <>
      <h3>
        <button
          type="button"
          aria-expanded={isOpen}
          aria-controls={panelId}
          onClick={onToggle}
          className="group flex min-h-20 w-full cursor-pointer items-center gap-2.5 rounded-[var(--radius-control)] border-t border-[#deded5] py-[18px] text-left outline-none focus-visible:outline-2 focus-visible:outline-ring md:gap-4 dark:border-border"
        >
          <Icon
            aria-hidden="true"
            strokeWidth={1.7}
            className="size-[21px] shrink-0 text-primary"
          />
          <span className="min-w-0 flex-1 wrap-anywhere">
            <span className="block text-[15px] leading-[1.4] font-medium underline-offset-4 group-hover:underline">
              {title}
            </span>
            <span className="mt-0.5 block text-sm leading-[1.4] font-normal text-[#676b63] dark:text-muted-foreground">
              {description}
            </span>
          </span>
          <span aria-hidden="true" className="text-xl leading-none font-normal">
            {isOpen ? '−' : '+'}
          </span>
        </button>
      </h3>
      <div id={panelId} hidden={!isOpen} className="pt-[26px] pb-[18px]">
        {isOpen && children}
      </div>
    </>
  );
};
