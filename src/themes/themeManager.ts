import { PRESET_THEMES, ThemeColors, ThemeDefinition } from './presets';

const THEME_STORAGE_KEY = 'vedtyper.theme.id';
const CUSTOM_THEMES_STORAGE_KEY = 'vedtyper.theme.custom';

/**
 * Converts a 6-digit hex color to space-separated HSL values ("H S% L%")
 * so shadcn/Tailwind hsl(var(--...)) utilities stay synced with CSS themes.
 */
export function hexToHslTuple(hex: string): string {
  const normalized = hex.replace('#', '').trim();
  const fullHex =
    normalized.length === 3
      ? normalized
          .split('')
          .map((c) => c + c)
          .join('')
      : normalized.padEnd(6, '0').slice(0, 6);

  const r = parseInt(fullHex.slice(0, 2), 16) / 255;
  const g = parseInt(fullHex.slice(2, 4), 16) / 255;
  const b = parseInt(fullHex.slice(4, 6), 16) / 255;

  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h /= 6;
  }

  return `${Math.round(h * 360)} ${Math.round(s * 100)}% ${Math.round(l * 100)}%`;
}

/**
 * Calculates relative luminance (0..1) of a hex color to decide dark/light surfaces.
 */
export function getLuminance(hex: string): number {
  const clean = hex.replace('#', '').trim();
  if (clean.length !== 6) return 0;
  const rgb = [
    parseInt(clean.slice(0, 2), 16) / 255,
    parseInt(clean.slice(2, 4), 16) / 255,
    parseInt(clean.slice(4, 6), 16) / 255,
  ].map((c) => (c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4)));
  return 0.2126 * rgb[0] + 0.7152 * rgb[1] + 0.0722 * rgb[2];
}

/**
 * Computes WCAG contrast ratio between two hex colors.
 */
export function getContrastRatio(hexA: string, hexB: string): number {
  const l1 = getLuminance(hexA);
  const l2 = getLuminance(hexB);
  const bright = Math.max(l1, l2);
  const dark = Math.min(l1, l2);
  return Number(((bright + 0.05) / (dark + 0.05)).toFixed(2));
}

/**
 * Mixes two hex colors by weight (0 = hexA, 1 = hexB).
 */
export function mixHex(hexA: string, hexB: string, weight: number): string {
  const cleanA = hexA.replace('#', '').padEnd(6, '0').slice(0, 6);
  const cleanB = hexB.replace('#', '').padEnd(6, '0').slice(0, 6);
  const a = [0, 2, 4].map((i) => parseInt(cleanA.slice(i, i + 2), 16));
  const b = [0, 2, 4].map((i) => parseInt(cleanB.slice(i, i + 2), 16));
  const mixed = a.map((v, idx) => Math.round(v + (b[idx] - v) * weight));
  return `#${mixed.map((v) => v.toString(16).padStart(2, '0')).join('')}`;
}

export function isValidHex(value: string): boolean {
  return /^#[0-9a-fA-F]{6}$/.test(value.trim());
}

/**
 * Applies a theme's 5 core CSS variables (--bg, --main, --sub, --text, --err)
 * and derived surface variables to document.documentElement for instant updates.
 */
export function applyThemeToDocument(theme: ThemeDefinition): void {
  if (typeof document === 'undefined') return;
  const root = document.documentElement;
  const { bg, main, sub, text, err } = theme.colors;
  const darkSurface = getLuminance(bg) < 0.35;

  // Core 5 CSS variables required by the theme architecture
  root.style.setProperty('--bg', bg);
  root.style.setProperty('--main', main);
  root.style.setProperty('--sub', sub);
  root.style.setProperty('--text', text);
  root.style.setProperty('--err', err);

  // Derived surface/accent variables for subtle cards, borders, and extra-err states
  const bgAlt = mixHex(bg, text, darkSurface ? 0.06 : 0.045);
  const bgElevated = mixHex(bg, text, darkSurface ? 0.1 : 0.07);
  const borderHex = mixHex(bg, sub, 0.32);
  const errExtra = mixHex(err, '#000000', 0.25);

  root.style.setProperty('--bg-alt', bgAlt);
  root.style.setProperty('--bg-elevated', bgElevated);
  root.style.setProperty('--err-extra', errExtra);

  // Sync Tailwind / shadcn HSL tokens so UI primitives match seamlessly
  root.style.setProperty('--background', hexToHslTuple(bg));
  root.style.setProperty('--foreground', hexToHslTuple(text));
  root.style.setProperty('--card', hexToHslTuple(bgAlt));
  root.style.setProperty('--card-foreground', hexToHslTuple(text));
  root.style.setProperty('--popover', hexToHslTuple(bgElevated));
  root.style.setProperty('--popover-foreground', hexToHslTuple(text));
  root.style.setProperty('--primary', hexToHslTuple(main));
  root.style.setProperty(
    '--primary-foreground',
    hexToHslTuple(getLuminance(main) > 0.45 ? '#09090b' : '#ffffff')
  );
  root.style.setProperty('--secondary', hexToHslTuple(bgAlt));
  root.style.setProperty('--secondary-foreground', hexToHslTuple(text));
  root.style.setProperty('--muted', hexToHslTuple(bgAlt));
  root.style.setProperty('--muted-foreground', hexToHslTuple(sub));
  root.style.setProperty('--accent', hexToHslTuple(bgElevated));
  root.style.setProperty('--accent-foreground', hexToHslTuple(text));
  root.style.setProperty('--destructive', hexToHslTuple(err));
  root.style.setProperty('--destructive-foreground', hexToHslTuple('#ffffff'));
  root.style.setProperty('--border', hexToHslTuple(borderHex));
  root.style.setProperty('--input', hexToHslTuple(borderHex));
  root.style.setProperty('--ring', hexToHslTuple(main));

  root.classList.toggle('dark', darkSurface);
  root.dataset.theme = theme.id;
}

export function loadCustomThemes(): ThemeDefinition[] {
  try {
    const raw = localStorage.getItem(CUSTOM_THEMES_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(validateThemeObject);
  } catch {
    return [];
  }
}

export function saveCustomThemes(themes: ThemeDefinition[]): void {
  try {
    localStorage.setItem(CUSTOM_THEMES_STORAGE_KEY, JSON.stringify(themes));
  } catch {
    // Ignore storage quota errors
  }
}

export function getSavedThemeId(): string | null {
  try {
    return localStorage.getItem(THEME_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveThemeId(id: string): void {
  try {
    localStorage.setItem(THEME_STORAGE_KEY, id);
  } catch {
    // Ignore storage quota errors
  }
}

/**
 * Picks initial theme: saved localStorage choice first, else system prefers-color-scheme.
 */
export function resolveInitialThemeId(customThemes: ThemeDefinition[]): string {
  const saved = getSavedThemeId();
  const all = [...PRESET_THEMES, ...customThemes];
  if (saved && all.some((t) => t.id === saved)) {
    return saved;
  }
  const prefersLight =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-color-scheme: light)').matches;
  return prefersLight ? 'vedtyper-light' : 'vedtyper-dark';
}

export function validateThemeObject(obj: unknown): obj is ThemeDefinition {
  if (!obj || typeof obj !== 'object') return false;
  const candidate = obj as Partial<ThemeDefinition>;
  if (typeof candidate.name !== 'string' || !candidate.name.trim()) return false;
  if (!candidate.colors || typeof candidate.colors !== 'object') return false;
  const c = candidate.colors as Partial<ThemeColors>;
  return (
    typeof c.bg === 'string' &&
    isValidHex(c.bg) &&
    typeof c.main === 'string' &&
    isValidHex(c.main) &&
    typeof c.sub === 'string' &&
    isValidHex(c.sub) &&
    typeof c.text === 'string' &&
    isValidHex(c.text) &&
    typeof c.err === 'string' &&
    isValidHex(c.err)
  );
}

export function exportThemeJson(theme: ThemeDefinition): string {
  return JSON.stringify(
    {
      name: theme.name,
      isDark: getLuminance(theme.colors.bg) < 0.35,
      colors: theme.colors,
    },
    null,
    2
  );
}

export function importThemeFromJson(rawJson: string): ThemeDefinition {
  const parsed = JSON.parse(rawJson);
  // Support either { name, colors: { bg, main, sub, text, err } } or flat { bg, main, sub, text, err }
  const normalized: ThemeDefinition = parsed?.colors
    ? {
        id: `custom-${Date.now()}`,
        name: String(parsed.name || 'Imported Theme').slice(0, 32),
        isDark: getLuminance(parsed.colors.bg) < 0.35,
        isCustom: true,
        colors: {
          bg: String(parsed.colors.bg).trim(),
          main: String(parsed.colors.main).trim(),
          sub: String(parsed.colors.sub).trim(),
          text: String(parsed.colors.text).trim(),
          err: String(parsed.colors.err).trim(),
        },
      }
    : {
        id: `custom-${Date.now()}`,
        name: String(parsed?.name || 'Imported Theme').slice(0, 32),
        isDark: getLuminance(String(parsed?.bg || '#000000')) < 0.35,
        isCustom: true,
        colors: {
          bg: String(parsed?.bg || '').trim(),
          main: String(parsed?.main || '').trim(),
          sub: String(parsed?.sub || '').trim(),
          text: String(parsed?.text || '').trim(),
          err: String(parsed?.err || '').trim(),
        },
      };

  if (!validateThemeObject(normalized)) {
    throw new Error(
      'Invalid theme JSON. Expected valid 6-digit hex codes for bg, main, sub, text, and err.'
    );
  }
  return normalized;
}
