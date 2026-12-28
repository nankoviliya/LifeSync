import { Pencil } from 'lucide-react';
import { useState } from 'react';

import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { ExportAccountData } from '@/features/userProfile/components/dataExport/ExportAccountData';
import { ImportAccountData } from '@/features/userProfile/components/dataImport/ImportAccountData';
import { UserProfileDataContainer } from '@/features/userProfile/components/profileData/UserProfileDataContainer';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { useAuth } from '@/stores/AuthProvider';

export const UserProfileDataContainerSkeleton = () => (
  <div className="flex flex-col gap-2">
    <Skeleton className="h-12 w-12 rounded-full" />
    <Skeleton className="h-4 w-[200px]" />
  </div>
);

export const UserProfile = () => {
  const { isLoading, user } = useAuth();
  const { translate } = useAppTranslations();
  const [isEditing, setIsEditing] = useState(false);

  return (
    <div className="pt-2 pb-5 md:pt-4 md:pb-7">
      <div className="mb-5 flex flex-wrap items-end justify-between gap-3 md:mb-6">
        <div className="min-w-0">
          <div className="mb-1 font-mono text-[11px] uppercase tracking-[0.08em] text-muted-foreground md:mb-1.5 md:text-[11.5px]">
            {translate('page-profile-subtitle', { defaultValue: 'Account' })}
          </div>
          <h1 className="m-0 truncate text-[22px] font-semibold tracking-[-0.025em] md:text-[28px]">
            {translate('page-profile-title', { defaultValue: 'Profile' })}
          </h1>
        </div>
        {!isEditing && (
          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setIsEditing(true)}
            >
              <Pencil className="h-4 w-4" />
              {translate('profile-edit-button', {
                defaultValue: 'Edit profile',
              })}
            </Button>
          </div>
        )}
      </div>
      <div className="p-1 md:p-2">
        {isLoading && <UserProfileDataContainerSkeleton />}
        {!isLoading && user && (
          <div className="flex flex-col gap-4 md:flex-row md:items-stretch">
            <UserProfileDataContainer
              userData={user}
              isEditing={isEditing}
              onEditingChange={setIsEditing}
            />
            <div className="flex flex-1 flex-col gap-4">
              <ExportAccountData />
              <ImportAccountData />
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
