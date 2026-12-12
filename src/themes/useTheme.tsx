import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { PRESET_THEMES, ThemeColors, ThemeDefinition } from './presets';
import {
  applyThemeToDocument,
  exportThemeJson,
  getLuminance,
  importThemeFromJson,
  loadCustomThemes,
  resolveInitialThemeId,
  saveCustomThemes,
  saveThemeId,
} from './themeManager';

interface ThemeContextValue {
  themes: ThemeDefinition[];
  activeTheme: ThemeDefinition;
  previewingTheme: ThemeDefinition | null;
  setTheme: (id: string) => void;
  previewTheme: (theme: ThemeDefinition | null) => void;
  saveCustomTheme: (name: string, colors: ThemeColors, existingId?: string) => ThemeDefinition;
  deleteCustomTheme: (id: string) => void;
  importTheme: (json: string) => ThemeDefinition;
  exportTheme: (theme?: ThemeDefinition) => string;
}

const ThemeContext = createContext<ThemeContextValue | null>(null);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [customThemes, setCustomThemes] = useState<ThemeDefinition[]>(() => loadCustomThemes());
  const [activeThemeId, setActiveThemeId] = useState<string>(() =>
    resolveInitialThemeId(loadCustomThemes())
  );
  const [previewingTheme, setPreviewingTheme] = useState<ThemeDefinition | null>(null);

  const themes = useMemo(() => [...PRESET_THEMES, ...customThemes], [customThemes]);

  const activeTheme = useMemo(
    () => themes.find((t) => t.id === activeThemeId) ?? PRESET_THEMES[0],
    [themes, activeThemeId]
  );

  // Apply either hovered preview theme or committed active theme immediately
  useEffect(() => {
    applyThemeToDocument(previewingTheme ?? activeTheme);
  }, [activeTheme, previewingTheme]);

  const setTheme = useCallback(
    (id: string) => {
      const target = themes.find((t) => t.id === id);
      if (!target) return;
      setActiveThemeId(target.id);
      setPreviewingTheme(null);
      saveThemeId(target.id);
    },
    [themes]
  );

  const previewTheme = useCallback((theme: ThemeDefinition | null) => {
    setPreviewingTheme(theme);
  }, []);

  const saveCustomTheme = useCallback(
    (name: string, colors: ThemeColors, existingId?: string): ThemeDefinition => {
      const trimmedName = name.trim() || 'Custom Theme';
      const newTheme: ThemeDefinition = {
        id: existingId ?? `custom-${Date.now()}`,
        name: trimmedName,
        isDark: getLuminance(colors.bg) < 0.35,
        isCustom: true,
        colors: { ...colors },
      };

      setCustomThemes((prev) => {
        const next = existingId
          ? prev.map((t) => (t.id === existingId ? newTheme : t))
          : [...prev, newTheme];
        saveCustomThemes(next);
        return next;
      });

      setActiveThemeId(newTheme.id);
      setPreviewingTheme(null);
      saveThemeId(newTheme.id);
      return newTheme;
    },
    []
  );

  const deleteCustomTheme = useCallback(
    (id: string) => {
      setCustomThemes((prev) => {
        const next = prev.filter((t) => t.id !== id);
        saveCustomThemes(next);
        return next;
      });
      if (activeThemeId === id) {
        setActiveThemeId('vedtyper-dark');
        saveThemeId('vedtyper-dark');
      }
    },
    [activeThemeId]
  );

  const importTheme = useCallback((json: string): ThemeDefinition => {
    const imported = importThemeFromJson(json);
    setCustomThemes((prev) => {
      const next = [...prev, imported];
      saveCustomThemes(next);
      return next;
    });
    setActiveThemeId(imported.id);
    setPreviewingTheme(null);
    saveThemeId(imported.id);
    return imported;
  }, []);

  const exportTheme = useCallback(
    (theme?: ThemeDefinition) => exportThemeJson(theme ?? activeTheme),
    [activeTheme]
  );

  const value = useMemo(
    () => ({
      themes,
      activeTheme,
      previewingTheme,
      setTheme,
      previewTheme,
      saveCustomTheme,
      deleteCustomTheme,
      importTheme,
      exportTheme,
    }),
    [
      themes,
      activeTheme,
      previewingTheme,
      setTheme,
      previewTheme,
      saveCustomTheme,
      deleteCustomTheme,
      importTheme,
      exportTheme,
    ]
  );

  return <ThemeContext.Provider value={value}>{children}</ThemeContext.Provider>;
};

export function useTheme(): ThemeContextValue {
  const ctx = useContext(ThemeContext);
  if (!ctx) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return ctx;
}
