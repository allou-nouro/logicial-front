import React, { createContext, useContext, useState, useCallback, useEffect } from 'react';
import i18n from 'i18next';
import { api } from '../services/api';

const SettingsContext = createContext(null);

const DEFAULT_SETTINGS = {
  storeName: 'السوبر ماركت',
  storePhone: '021 00 00 00',
  storeAddress: 'الجزائر العاصمة، الجزائر',
  taxRate: '19',
  currency: 'د.ج',
  currencyCode: 'DZD',
  receiptFooter: 'شكراً لتسوقكم معنا',
  lowStockAlert: '10',
  enableBarcodeSound: true,
  autoPrint: false,
  language: 'ar',
  theme: 'light',
};

export function SettingsProvider({ children }) {
  const [settings, setSettings] = useState(() => {
    const saved = localStorage.getItem('pos_settings');
    return saved ? { ...DEFAULT_SETTINGS, ...JSON.parse(saved) } : DEFAULT_SETTINGS;
  });

  useEffect(() => {
    api.settings.getAll().then((data) => {
      const merged = { ...DEFAULT_SETTINGS, ...data };
      setSettings(merged);
      localStorage.setItem('pos_settings', JSON.stringify(merged));
    }).catch(() => {});
  }, []);

  const updateSettings = useCallback(async (updates) => {
    setSettings((prev) => {
      const next = { ...prev, ...updates };
      localStorage.setItem('pos_settings', JSON.stringify(next));
      return next;
    });

    try {
      await api.settings.update(updates);
    } catch (err) {
      console.error('updateSettings error:', err);
    }
  }, []);

  const formatCurrency = useCallback(
    (amount) => {
      const num = Number(amount) || 0;
      return `${num.toFixed(2)} ${settings.currency}`;
    },
    [settings.currency]
  );

  const toggleTheme = useCallback(() => {
    const next = settings.theme === 'dark' ? 'light' : 'dark';
    updateSettings({ theme: next });
  }, [settings.theme, updateSettings]);

  const setLanguage = useCallback((lang) => {
    updateSettings({ language: lang });
    i18n.changeLanguage(lang);
  }, [updateSettings]);

  useEffect(() => {
    if (settings.language !== i18n.language) {
      i18n.changeLanguage(settings.language);
    }
  }, [settings.language]);

  useEffect(() => {
    const dir = settings.language === 'ar' || i18n.language === 'ar' ? 'rtl' : 'ltr';
    document.documentElement.dir = dir;
    document.documentElement.lang = settings.language || i18n.language;
  }, [settings.language]);

  useEffect(() => {
    if (settings.theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [settings.theme]);

  return (
    <SettingsContext.Provider value={{ settings, updateSettings, formatCurrency, toggleTheme, setLanguage }}>
      {children}
    </SettingsContext.Provider>
  );
}

export function useSettings() {
  const ctx = useContext(SettingsContext);
  if (!ctx) throw new Error('useSettings must be used within SettingsProvider');
  return ctx;
}

export default SettingsContext;
