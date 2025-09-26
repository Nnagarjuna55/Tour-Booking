import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';

import en from './locales/en.json';
import es from './locales/es.json';

const resources = {
  en: { translation: en },
  es: { translation: es },
};

// determine initial language: localStorage -> navigator -> fallback
const stored = typeof window !== 'undefined' ? localStorage.getItem('i18nextLng') : null;
const navigatorLang = typeof navigator !== 'undefined' ? navigator.language.split('-')[0] : null;
const initialLng = (stored || navigatorLang || 'en') as string;

i18n.use(initReactI18next).init({
  resources,
  lng: initialLng,
  fallbackLng: 'en',
  interpolation: { escapeValue: false },
});

// ensure the document <html> has the correct lang attribute
if (typeof document !== 'undefined') {
  document.documentElement.lang = i18n.language || initialLng;
}

export default i18n;
