import i18n from 'i18next';
import { initReactI18next } from 'react-i18next';
import LanguageDetector from 'i18next-browser-languagedetector';

i18n
  .use(LanguageDetector)
  .use(initReactI18next)
  .init({
    fallbackLng: 'ar',
    supportedLngs: ['en', 'ar'],
    debug: false,
    interpolation: {
      escapeValue: false,
    },
    detection: {
      order: ['localStorage'],
      caches: ['localStorage'],
    },
    resources: {},
    react: {
      useSuspense: false,
    },
  });

// Load translations dynamically
const loadTranslations = async (lng) => {
  try {
    const response = await fetch(`/locales/${lng}/translation.json`);
    const translations = await response.json();
    i18n.addResourceBundle(lng, 'translation', translations, true, true);
  } catch (error) {
    console.error(`Failed to load ${lng} translations:`, error);
  }
};

// Load both languages
Promise.all([loadTranslations('ar'), loadTranslations('en')]).then(() => {
  // Use localStorage, default to 'ar' instead of 'en'
  const savedLng = localStorage.getItem('i18nextLng') || 'ar';
  
  if (!localStorage.getItem('i18nextLng')) {
    localStorage.setItem('i18nextLng', 'ar');
  }

  i18n.changeLanguage(savedLng);
  document.documentElement.dir = savedLng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = savedLng;
});

i18n.on('languageChanged', (lng) => {
  document.documentElement.dir = lng === 'ar' ? 'rtl' : 'ltr';
  document.documentElement.lang = lng;
});

export default i18n;
