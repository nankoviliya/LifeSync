import i18n from 'i18next';
import HttpBackend, { HttpBackendOptions } from 'i18next-http-backend';
import { initReactI18next } from 'react-i18next';

import { environment } from '@/config/currentEnvironment';
import { endpointsOptions } from '@/config/endpoints/endpointsOptions';
import { appLanguages } from '@/types/appLanguages';

i18n.on('languageChanged', (language) => {
  document.documentElement.lang = language;
});

i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init<HttpBackendOptions>({
    lng: appLanguages.english,
    fallbackLng: appLanguages.english,
    supportedLngs: Object.values(appLanguages),
    backend: {
      loadPath: `${environment.xApiUrl}${endpointsOptions.getTranslations.endpoint}/{{lng}}`,
    },
    load: 'currentOnly',
    debug: false,
    keySeparator: false,
    interpolation: {
      escapeValue: false,
    },
  });

export default i18n;
