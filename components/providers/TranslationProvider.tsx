import React, { useState, useEffect, ReactNode } from 'react';
import { TranslationContext, Language, translateText, detectLanguage, saveLanguage } from '@/lib/i18n';

// Import all translation files
import idTranslations from '@/locales/id.json';
import enTranslations from '@/locales/en.json';
import jaTranslations from '@/locales/ja.json';

interface TranslationProviderProps {
  children: ReactNode;
}

const translations = {
  id: idTranslations,
  en: enTranslations,
  ja: jaTranslations
};

export const TranslationProvider: React.FC<TranslationProviderProps> = ({ children }) => {
  const [language, setLanguageState] = useState<Language>('id');
  const [isLoaded, setIsLoaded] = useState(false);

  useEffect(() => {
    const detectedLanguage = detectLanguage();
    setLanguageState(detectedLanguage);
    setIsLoaded(true);
  }, []);

  const setLanguage = (lang: Language) => {
    setLanguageState(lang);
    saveLanguage(lang);
  };

  const t = (key: string, params?: Record<string, string | number>): string => {
    return translateText(translations[language], key, params);
  };

  // Don't render until language is loaded to prevent hydration mismatch
  if (!isLoaded) {
    return <div className="min-h-screen bg-gray-50" />;
  }

  return (
    <TranslationContext.Provider value={{ language, setLanguage, t }}>
      {children}
    </TranslationContext.Provider>
  );
};

export default TranslationProvider;
