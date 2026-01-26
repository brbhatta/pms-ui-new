import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import translationEN from '../locales/en/translation.json';
import translationNP from '../locales/np/translation.json';

// the translations
const resources = {
  en: {
    translation: translationEN,
  },
  np: {
    translation: translationNP,
  },
};

const getInitialLanguage = () => {
  if (typeof window !== 'undefined') {
    const storedLng = localStorage.getItem('i18nextLng');
    if (storedLng) return storedLng;
  }
  return 'en';
};

i18n
  .use(initReactI18next as any) // passes i18n down to react-i18next
  .init({
    resources,
    lng: getInitialLanguage(),
    interpolation: {
      escapeValue: false, // react already safes from xss
    },
    react: {
      useSuspense: true,
    },
  } as any);

export default i18n;
