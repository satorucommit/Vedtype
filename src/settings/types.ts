/**
 * User preferences and test behavior settings for VedTyper.
 */

export type FontOption =
  | 'Roboto Mono'
  | 'JetBrains Mono'
  | 'Fira Code'
  | 'Source Code Pro'
  | 'IBM Plex Mono';

export type FontSizeOption = 'sm' | 'md' | 'lg' | 'xl';
export type CaretStyleOption = 'line' | 'block' | 'underline' | 'outline' | 'off';
export type LayoutWidthOption = 'compact' | 'comfortable' | 'wide';
export type SoundPackOption = 'off' | 'mechanical' | 'soft' | 'typewriter';
export type TestDifficultyOption = 'normal' | 'expert' | 'master';
export type StopOnErrorOption = 'off' | 'word' | 'letter';

export interface VedTyperSettings {
  fontFamily: FontOption;
  fontSize: FontSizeOption;
  caretStyle: CaretStyleOption;
  smoothCaret: boolean;
  animations: boolean;
  soundPack: SoundPackOption;
  layoutWidth: LayoutWidthOption;
  showLiveWpm: boolean;
  showLiveAcc: boolean;
  showTimer: boolean;
  showKeymap: boolean;
  difficulty: TestDifficultyOption;
  stopOnError: StopOnErrorOption;
  blindMode: boolean;
  freedomMode: boolean;
}

export const FONT_OPTIONS: { value: FontOption; label: string; css: string }[] = [
  { value: 'Roboto Mono', label: 'Roboto Mono', css: "'Roboto Mono', monospace" },
  { value: 'JetBrains Mono', label: 'JetBrains Mono', css: "'JetBrains Mono', monospace" },
  { value: 'Fira Code', label: 'Fira Code', css: "'Fira Code', monospace" },
  { value: 'Source Code Pro', label: 'Source Code Pro', css: "'Source Code Pro', monospace" },
  { value: 'IBM Plex Mono', label: 'IBM Plex Mono', css: "'IBM Plex Mono', monospace" },
];

export const FONT_SIZE_MAP: Record<FontSizeOption, { label: string; rem: string }> = {
  sm: { label: 'Small', rem: '1.3rem' },
  md: { label: 'Medium', rem: '1.65rem' },
  lg: { label: 'Large', rem: '2rem' },
  xl: { label: 'Extra Large', rem: '2.35rem' },
};

export const LAYOUT_WIDTH_MAP: Record<LayoutWidthOption, { label: string; px: string }> = {
  compact: { label: 'Compact (760px)', px: '760px' },
  comfortable: { label: 'Comfortable (960px)', px: '960px' },
  wide: { label: 'Wide (1180px)', px: '1180px' },
};

export function getDefaultSettings(): VedTyperSettings {
  const prefersReducedMotion =
    typeof window !== 'undefined' &&
    window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

  return {
    fontFamily: 'Roboto Mono',
    fontSize: 'md',
    caretStyle: 'line',
    smoothCaret: !prefersReducedMotion,
    animations: !prefersReducedMotion,
    soundPack: 'off',
    layoutWidth: 'comfortable',
    showLiveWpm: true,
    showLiveAcc: true,
    showTimer: true,
    showKeymap: false,
    difficulty: 'normal',
    stopOnError: 'off',
    blindMode: false,
    freedomMode: false,
  };
}
