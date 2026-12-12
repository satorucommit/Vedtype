import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import {
  FONT_OPTIONS,
  FONT_SIZE_MAP,
  getDefaultSettings,
  LAYOUT_WIDTH_MAP,
  VedTyperSettings,
} from './types';

const SETTINGS_STORAGE_KEY = 'vedtyper.settings.v1';

interface SettingsContextValue {
  settings: VedTyperSettings;
  updateSetting: <K extends keyof VedTyperSettings>(key: K, value: VedTyperSettings[K]) => void;
  resetSettings: () => void;
}

const SettingsContext = createContext<SettingsContextValue | null>(null);

function loadStoredSettings(): VedTyperSettings {
  const defaults = getDefaultSettings();
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return { ...defaults, ...parsed };
  } catch {
    return defaults;
  }
}

export const SettingsProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [settings, setSettings] = useState<VedTyperSettings>(() => loadStoredSettings());

  // Persist to localStorage & sync CSS custom properties instantly
  useEffect(() => {
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify(settings));
    } catch {
      // Ignore storage quota errors
    }

    if (typeof document !== 'undefined') {
      const root = document.documentElement;
      const fontMeta = FONT_OPTIONS.find((f) => f.value === settings.fontFamily);
      root.style.setProperty('--typing-font', fontMeta?.css ?? "'Roboto Mono', monospace");
      root.style.setProperty(
        '--typing-font-size',
        FONT_SIZE_MAP[settings.fontSize]?.rem ?? '1.65rem'
      );
      root.style.setProperty(
        '--layout-max-width',
        LAYOUT_WIDTH_MAP[settings.layoutWidth]?.px ?? '960px'
      );
      root.classList.toggle('no-animations', !settings.animations);
    }
  }, [settings]);

  const updateSetting = useCallback(
    <K extends keyof VedTyperSettings>(key: K, value: VedTyperSettings[K]) => {
      setSettings((prev) => ({ ...prev, [key]: value }));
    },
    []
  );

  const resetSettings = useCallback(() => {
    setSettings(getDefaultSettings());
  }, []);

  const value = useMemo(
    () => ({ settings, updateSetting, resetSettings }),
    [settings, updateSetting, resetSettings]
  );

  return <SettingsContext.Provider value={value}>{children}</SettingsContext.Provider>;
};

export function useSettings(): SettingsContextValue {
  const ctx = useContext(SettingsContext);
  if (!ctx) {
    throw new Error('useSettings must be used within a SettingsProvider');
  }
  return ctx;
}
