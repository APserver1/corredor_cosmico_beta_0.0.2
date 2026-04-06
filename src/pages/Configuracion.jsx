import React, { useContext } from 'react';
import { LanguageContext } from '../contexts/LanguageContext';
import './Configuracion.css';

export default function Configuracion() {
  const { language, changeLanguage } = useContext(LanguageContext);

  const handleLanguageChange = (e) => {
    changeLanguage(e.target.value);
  };

  const text = {
    es: { title: 'Configuración', language: 'Idioma' },
    en: { title: 'Configuration', language: 'Language' },
    ja: { title: '設定', language: '言語' },
    ru: { title: 'Настройки', language: 'Язык' },
    pt: { title: 'Configuração', language: 'Idioma' },
  };

  const t = text[language] || text.es;

  return (
    <div className="configuracion-container">
      <h2>{t.title}</h2>
      <div className="config-section">
        <label htmlFor="language-select">{t.language}: </label>
        <select 
          id="language-select" 
          value={language} 
          onChange={handleLanguageChange}
          className="language-select"
        >
          <option value="es">Español</option>
          <option value="en">English</option>
          <option value="ja">日本語</option>
          <option value="ru">Русский</option>
          <option value="pt">Português</option>
        </select>
      </div>
    </div>
  );
}
