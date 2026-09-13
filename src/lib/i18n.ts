import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import HttpBackend from 'i18next-http-backend';

void i18n
  .use(HttpBackend)
  .use(initReactI18next)
  .init({
    lng: 'fr',
    fallbackLng: 'fr',
    supportedLngs: ['fr'],
    ns: ['common', 'horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'],
    defaultNS: 'common',
    fallbackNS: ['horses', 'members', 'finances', 'stocks', 'planning', 'admin', 'showcase'],
    backend: {
      loadPath: '/locales/{{lng}}/{{ns}}.json',
    },
    interpolation: {
      escapeValue: false,
    },
    react: {
      useSuspense: true,
    }
  });

export default i18n;
