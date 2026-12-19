/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { createContext, useContext, useState, useEffect, useCallback } from 'react';
import {
  AppLanguageCode,
  LanguageOption,
  SUPPORTED_LANGUAGES,
  TRANSLATIONS,
  TranslationKeys,
} from '../data/translations.ts';

const LANG_STORAGE_KEY = 'bankora_language_v1';
const LEGACY_LANG_STORAGE_KEY = 'bankora_app_language';

interface LanguageContextType {
  language: AppLanguageCode;
  languageInfo: LanguageOption;
  setLanguage: (code: AppLanguageCode) => void;
  t: (key: keyof TranslationKeys) => string;
  availableLanguages: LanguageOption[];
}

const LanguageContext = createContext<LanguageContextType | undefined>(undefined);

function getInitialLanguage(): AppLanguageCode {
  try {
    const saved =
      (localStorage.getItem(LANG_STORAGE_KEY) as AppLanguageCode | null) ||
      (localStorage.getItem(LEGACY_LANG_STORAGE_KEY) as AppLanguageCode | null);
    if (saved && SUPPORTED_LANGUAGES.some((l) => l.code === saved)) {
      return saved;
    }
  } catch {
    // Fallback to English if storage unavailable
  }
  return 'en';
}

export const LanguageProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [language, setLanguageState] = useState<AppLanguageCode>(getInitialLanguage);

  const languageInfo =
    SUPPORTED_LANGUAGES.find((l) => l.code === language) || SUPPORTED_LANGUAGES[0];

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
      localStorage.setItem(LEGACY_LANG_STORAGE_KEY, language);
      document.documentElement.lang = language;
      document.documentElement.dir = languageInfo.dir === 'rtl' ? 'rtl' : 'ltr';
    } catch {
      // Ignore storage/DOM errors
    }
  }, [language, languageInfo.dir]);

  const setLanguage = useCallback((code: AppLanguageCode) => {
    if (SUPPORTED_LANGUAGES.some((l) => l.code === code)) {
      setLanguageState(code);
    }
  }, []);

  const t = useCallback(
    (key: keyof TranslationKeys): string => {
      const dict = TRANSLATIONS[language] || TRANSLATIONS.en;
      return dict[key] || TRANSLATIONS.en[key] || key;
    },
    [language]
  );

  return (
    <LanguageContext.Provider
      value={{
        language,
        languageInfo,
        setLanguage,
        t,
        availableLanguages: SUPPORTED_LANGUAGES,
      }}
    >
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = (): LanguageContextType => {
  const ctx = useContext(LanguageContext);
  if (!ctx) {
    throw new Error('useLanguage must be used within a LanguageProvider');
  }
  return ctx;
};
