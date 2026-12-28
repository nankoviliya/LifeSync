import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useCallback, useState } from 'react';

import { endpoints } from '@/config/endpoints/endpoints';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { useAppTranslations } from '@/hooks/useAppTranslations';
import { put } from '@/lib/apiClient';
import { IUserProfileDataModel } from '@/types/userProfileDataModel';

export type EditableField = 'firstName' | 'lastName' | 'language';

interface IUpdateAccountRequestModel {
  firstName: string;
  lastName: string;
  languageId: string;
}

interface ProfileNotice {
  id: number;
  type: 'saved' | 'undone' | 'empty';
  field: EditableField;
  undo?: () => void;
}

interface FieldChange<TValue> {
  value: TValue;
  isUndo?: boolean;
}

const accountQueryKey = [endpointsOptions.getUserAccountData.key];

export const useProfileEditing = () => {
  const [notice, setNotice] = useState<ProfileNotice | null>(null);

  // A new id restarts the timer and makes screen readers announce an equal message again.
  const showNotice = (nextNotice: Omit<ProfileNotice, 'id'>) =>
    setNotice((previous) => ({ ...nextNotice, id: (previous?.id ?? 0) + 1 }));

  const dismissNotice = useCallback(() => setNotice(null), []);

  const callbacks = { onStart: dismissNotice, onSaved: showNotice };

  return {
    firstName: useFieldSave('firstName', callbacks),
    lastName: useFieldSave('lastName', callbacks),
    language: useFieldSave('language', callbacks),
    notice,
    showEmptyNotice: (field: EditableField) =>
      showNotice({ type: 'empty', field }),
    dismissNotice,
  };
};

interface FieldSaveCallbacks {
  onStart: () => void;
  onSaved: (notice: Omit<ProfileNotice, 'id'>) => void;
}

const useFieldSave = <TField extends EditableField>(
  field: TField,
  { onStart, onSaved }: FieldSaveCallbacks,
) => {
  type Value = IUserProfileDataModel[TField];

  const queryClient = useQueryClient();
  const { i18n } = useAppTranslations();

  const mutation = useMutation({
    // The API replaces all fields together, so saves run one after another.
    scope: { id: 'update-account' },
    networkMode: 'always',
    onMutate: onStart,
    mutationFn: async ({ value }: FieldChange<Value>) => {
      const account =
        queryClient.getQueryData<IUserProfileDataModel>(accountQueryKey);
      if (!account) throw new Error('The account is not loaded.');

      const nextAccount: IUserProfileDataModel = { ...account, [field]: value };
      const { firstName, lastName, language } = nextAccount;
      await put<string, IUpdateAccountRequestModel>(
        endpoints.account.modifyAccountData,
        { firstName, lastName, languageId: language.id },
      );

      // LanguageSync hides the page while it loads a language, so load it first.
      if (field === 'language') await i18n.changeLanguage(language.code);

      queryClient.setQueryData<IUserProfileDataModel>(
        accountQueryKey,
        (current) => current && { ...current, [field]: value },
      );

      return account[field];
    },
    onSuccess: (previousValue, { isUndo }) =>
      onSaved(
        isUndo
          ? { type: 'undone', field }
          : {
              type: 'saved',
              field,
              undo: () =>
                mutation.mutate({ value: previousValue, isUndo: true }),
            },
      ),
  });

  return {
    isSaving: mutation.isPending,
    failedValue: mutation.isError ? mutation.variables.value : undefined,
    save: (value: Value) => mutation.mutate({ value }),
    retry: () => {
      if (mutation.isError) mutation.mutate(mutation.variables);
    },
    cancel: mutation.reset,
  };
};
