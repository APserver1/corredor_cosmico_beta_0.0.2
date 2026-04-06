import React, { createContext, useState, useEffect, useContext } from 'react';

export const LanguageContext = createContext();

export const LanguageProvider = ({ children }) => {
  const [language, setLanguage] = useState('es'); // Default to Spanish

  useEffect(() => {
    // Check local storage first
    const storedLang = localStorage.getItem('cc_language');
    if (storedLang) {
      setLanguage(storedLang);
    } else {
      // Auto-detect based on browser language
      const browserLang = navigator.language || navigator.userLanguage;
      if (browserLang.startsWith('en')) setLanguage('en');
      else if (browserLang.startsWith('ja')) setLanguage('ja');
      else if (browserLang.startsWith('ru')) setLanguage('ru');
      else if (browserLang.startsWith('pt')) setLanguage('pt');
      else setLanguage('es'); // Default fallback
    }
  }, []);

  const changeLanguage = (lang) => {
    setLanguage(lang);
    localStorage.setItem('cc_language', lang);
  };

  return (
    <LanguageContext.Provider value={{ language, changeLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
};

export const useLanguage = () => useContext(LanguageContext);
