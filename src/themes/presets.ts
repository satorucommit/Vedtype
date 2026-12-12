/**
 * Theme definitions for VedTyper.
 * Uses five core CSS variables (--bg, --main, --sub, --text, --err)
 * for instant zero-reload theme switching.
 */

export interface ThemeColors {
  bg: string;
  main: string;
  sub: string;
  text: string;
  err: string;
}

export interface ThemeDefinition {
  id: string;
  name: string;
  isDark: boolean;
  isCustom?: boolean;
  colors: ThemeColors;
}

export const PRESET_THEMES: ThemeDefinition[] = [
  {
    id: 'vedtyper-dark',
    name: 'VedTyper Dark',
    isDark: true,
    colors: {
      bg: '#0b0e17',
      main: '#a78bfa',
      sub: '#64748b',
      text: '#e2e8f0',
      err: '#ef4444',
    },
  },
  {
    id: 'vedtyper-light',
    name: 'VedTyper Light',
    isDark: false,
    colors: {
      bg: '#f8fafc',
      main: '#7c3aed',
      sub: '#94a3b8',
      text: '#0f172a',
      err: '#dc2626',
    },
  },
  {
    id: 'dracula',
    name: 'Dracula',
    isDark: true,
    colors: {
      bg: '#282a36',
      main: '#bd93f9',
      sub: '#6272a4',
      text: '#f8f8f2',
      err: '#ff5555',
    },
  },
  {
    id: 'nord',
    name: 'Nord',
    isDark: true,
    colors: {
      bg: '#2e3440',
      main: '#88c0d0',
      sub: '#616e88',
      text: '#eceff4',
      err: '#bf616a',
    },
  },
  {
    id: 'solarized-dark',
    name: 'Solarized Dark',
    isDark: true,
    colors: {
      bg: '#002b36',
      main: '#b58900',
      sub: '#586e75',
      text: '#93a1a1',
      err: '#dc322f',
    },
  },
  {
    id: 'solarized-light',
    name: 'Solarized Light',
    isDark: false,
    colors: {
      bg: '#fdf6e3',
      main: '#268bd2',
      sub: '#93a1a1',
      text: '#586e75',
      err: '#dc322f',
    },
  },
  {
    id: 'gruvbox-dark',
    name: 'Gruvbox Dark',
    isDark: true,
    colors: {
      bg: '#282828',
      main: '#fabd2f',
      sub: '#7c6f64',
      text: '#ebdbb2',
      err: '#fb4934',
    },
  },
  {
    id: 'tokyo-night',
    name: 'Tokyo Night',
    isDark: true,
    colors: {
      bg: '#1a1b26',
      main: '#7aa2f7',
      sub: '#565f89',
      text: '#c0caf5',
      err: '#f7768e',
    },
  },
  {
    id: 'catppuccin-mocha',
    name: 'Catppuccin Mocha',
    isDark: true,
    colors: {
      bg: '#1e1e2e',
      main: '#cba6f7',
      sub: '#6c7086',
      text: '#cdd6f4',
      err: '#f38ba8',
    },
  },
  {
    id: 'monokai',
    name: 'Monokai',
    isDark: true,
    colors: {
      bg: '#272822',
      main: '#a6e22e',
      sub: '#75715e',
      text: '#f8f8f2',
      err: '#f92672',
    },
  },
  {
    id: 'matrix',
    name: 'Matrix',
    isDark: true,
    colors: {
      bg: '#030804',
      main: '#22c55e',
      sub: '#166534',
      text: '#bbf7d0',
      err: '#ef4444',
    },
  },
  {
    id: 'ocean',
    name: 'Ocean',
    isDark: true,
    colors: {
      bg: '#0a192f',
      main: '#64ffda',
      sub: '#495670',
      text: '#ccd6f6',
      err: '#ff6b6b',
    },
  },
  {
    id: 'sunset',
    name: 'Sunset',
    isDark: true,
    colors: {
      bg: '#1f121e',
      main: '#fb923c',
      sub: '#7e5a78',
      text: '#fde68a',
      err: '#f43f5e',
    },
  },
  {
    id: 'mint',
    name: 'Mint',
    isDark: false,
    colors: {
      bg: '#ecfdf5',
      main: '#059669',
      sub: '#6ee7b7',
      text: '#064e3b',
      err: '#e11d48',
    },
  },
  {
    id: 'rose',
    name: 'Rosé Pine',
    isDark: true,
    colors: {
      bg: '#191724',
      main: '#ebbcba',
      sub: '#6e6a86',
      text: '#e0def4',
      err: '#eb6f92',
    },
  },
  {
    id: 'lavender',
    name: 'Lavender',
    isDark: false,
    colors: {
      bg: '#f5f3ff',
      main: '#7c3aed',
      sub: '#a78bfa',
      text: '#2e1065',
      err: '#e11d48',
    },
  },
  {
    id: 'forest',
    name: 'Forest',
    isDark: true,
    colors: {
      bg: '#111c16',
      main: '#84cc16',
      sub: '#4d6b57',
      text: '#d9f99d',
      err: '#f87171',
    },
  },
  {
    id: 'high-contrast',
    name: 'High Contrast',
    isDark: true,
    colors: {
      bg: '#000000',
      main: '#facc15',
      sub: '#737373',
      text: '#ffffff',
      err: '#ff3333',
    },
  },
  {
    id: 'retro-terminal',
    name: 'Retro Terminal',
    isDark: true,
    colors: {
      bg: '#120d05',
      main: '#ffb000',
      sub: '#7a5400',
      text: '#ffd27f',
      err: '#ff4d4d',
    },
  },
  {
    id: 'monochrome',
    name: 'Monochrome',
    isDark: true,
    colors: {
      bg: '#141414',
      main: '#ffffff',
      sub: '#666666',
      text: '#d4d4d4',
      err: '#a3a3a3',
    },
  },
  {
    id: 'cyberpunk',
    name: 'Cyberpunk',
    isDark: true,
    colors: {
      bg: '#120720',
      main: '#f43f5e',
      sub: '#6d28d9',
      text: '#22d3ee',
      err: '#fde047',
    },
  },
  {
    id: 'paper',
    name: 'Warm Paper',
    isDark: false,
    colors: {
      bg: '#f5efe6',
      main: '#b45309',
      sub: '#a8a29e',
      text: '#292524',
      err: '#dc2626',
    },
  },
];
