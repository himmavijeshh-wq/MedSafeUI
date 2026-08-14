import { createContext, useContext, useState, useEffect } from 'react';
import { fetchSettings, updateSettings as saveSettingsApi } from '../apis/settingsApi';

const DEFAULT_SETTINGS = {
  themeMode: 'light',
  primaryColor: '#5a4bda',
  sidebarColor: '#1e1b4b',
  fontFamily: 'Inter',
  fontWeight: '500',
  textColor: '#1e293b',
  siteName: 'MedSafe AI'
};

const ThemeContext = createContext();

export const ThemeProvider = ({ children }) => {
  const [themeSettings, setThemeSettings] = useState(() => {
    try {
      const saved = localStorage.getItem('medsafe_theme_settings');
      return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
    } catch (e) {
      return DEFAULT_SETTINGS;
    }
  });

  const [loadingSettings, setLoadingSettings] = useState(true);

  // Apply CSS custom properties dynamically to DOM
  const applyThemeToDOM = (settings) => {
    const root = document.documentElement;

    root.style.setProperty('--ms-primary', settings.primaryColor || '#5a4bda');
    root.style.setProperty('--ms-sidebar-bg', settings.sidebarColor || '#1e1b4b');
    root.style.setProperty('--ms-font-family', settings.fontFamily ? `'${settings.fontFamily}', sans-serif` : "'Inter', sans-serif");
    root.style.setProperty('--ms-font-weight-normal', settings.fontWeight || '500');

    if (settings.themeMode === 'dark') {
      document.body.classList.add('dark-theme');
      root.style.setProperty('--ms-bg', '#0f172a');
      root.style.setProperty('--ms-surface', '#1e293b');
      root.style.setProperty('--ms-text', '#f8fafc');
      root.style.setProperty('--ms-text-muted', '#94a3b8');
      root.style.setProperty('--ms-border', '#334155');
    } else {
      document.body.classList.remove('dark-theme');
      root.style.setProperty('--ms-bg', '#f8fafc');
      root.style.setProperty('--ms-surface', '#ffffff');
      root.style.setProperty('--ms-text', settings.textColor || '#1e293b');
      root.style.setProperty('--ms-text-muted', '#64748b');
      root.style.setProperty('--ms-border', '#e2e8f0');
    }
  };

  // Load from MongoDB on mount
  useEffect(() => {
    const loadSettingsFromDB = async () => {
      try {
        setLoadingSettings(true);
        const res = await fetchSettings();
        if (res && res.data && res.data.settings) {
          const dbSettings = { ...DEFAULT_SETTINGS, ...res.data.settings };
          setThemeSettings(dbSettings);
          localStorage.setItem('medsafe_theme_settings', JSON.stringify(dbSettings));
          applyThemeToDOM(dbSettings);
        }
      } catch (err) {
        console.error('Failed to load theme settings from DB, using fallback:', err);
        applyThemeToDOM(themeSettings);
      } finally {
        setLoadingSettings(false);
      }
    };

    loadSettingsFromDB();
  }, []);

  // Update theme settings (and save to DB & localStorage)
  const saveThemeSettings = async (newSettings) => {
    const updated = { ...themeSettings, ...newSettings };
    setThemeSettings(updated);
    localStorage.setItem('medsafe_theme_settings', JSON.stringify(updated));
    applyThemeToDOM(updated);

    try {
      await saveSettingsApi(updated);
    } catch (err) {
      console.error('Failed to persist theme settings to DB:', err);
    }
  };

  // Live preview without saving to DB yet
  const previewThemeSettings = (newSettings) => {
    const updated = { ...themeSettings, ...newSettings };
    setThemeSettings(updated);
    applyThemeToDOM(updated);
  };

  return (
    <ThemeContext.Provider value={{ themeSettings, saveThemeSettings, previewThemeSettings, loadingSettings }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => useContext(ThemeContext);
