import React from 'react';
import { BarChart3, Command, Palette, Settings, Keyboard } from 'lucide-react';
import { StreakData } from '@/results/historyStorage';

interface HeaderProps {
  focusFade: boolean;
  activeThemeName: string;
  streak: StreakData;
  onResetToTest: () => void;
  onOpenStats: () => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenCommandPalette: () => void;
}

const Header: React.FC<HeaderProps> = ({
  focusFade,
  activeThemeName,
  streak,
  onResetToTest,
  onOpenStats,
  onOpenThemes,
  onOpenSettings,
  onOpenCommandPalette,
}) => {
  return (
    <header
      className={`ved-focus-fade w-full py-5 px-4 sm:px-6 ${
        focusFade ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className="mx-auto flex items-center justify-between gap-4"
        style={{ maxWidth: 'var(--layout-max-width)' }}
      >
        {/* Unique VedTyper Keycap-V + Rhythm Caret Brand Mark */}
        <button
          type="button"
          onClick={onResetToTest}
          className="group flex items-center gap-3 rounded-lg px-1.5 py-1 text-left transition-opacity hover:opacity-95"
          aria-label="VedTyper Home / New Test"
        >
          <span
            className="relative flex h-10 w-10 items-center justify-center rounded-xl border transition-transform duration-200 group-hover:-translate-y-0.5"
            style={{
              backgroundColor: 'var(--bg-alt)',
              borderColor: 'color-mix(in srgb, var(--main) 45%, transparent)',
              boxShadow: '0 3px 0 0 color-mix(in srgb, var(--main) 32%, transparent)',
            }}
          >
            <svg
              viewBox="0 0 36 36"
              className="h-6 w-6"
              fill="none"
              aria-hidden="true"
            >
              {/* Inner keycap bevel */}
              <rect
                x="4"
                y="4"
                width="28"
                height="26"
                rx="6"
                stroke="color-mix(in srgb, var(--sub) 45%, transparent)"
                strokeWidth="1.5"
              />
              {/* Stylized V morphing into a vertical typing caret */}
              <path
                d="M10.5 11.5L16.5 23.5L22.5 11.5"
                stroke="var(--main)"
                strokeWidth="2.6"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
              {/* Tactile caret pulse bar */}
              <line
                x1="25.5"
                y1="10.5"
                x2="25.5"
                y2="23.5"
                stroke="var(--text)"
                strokeWidth="2.4"
                strokeLinecap="round"
              />
            </svg>
          </span>
          <div className="leading-tight">
            <span className="block text-[10px] font-mono uppercase tracking-[0.22em] text-[var(--sub)]">
              flow · precision
            </span>
            <span className="block text-xl font-bold tracking-tight text-[var(--text)]">
              Ved<span style={{ color: 'var(--main)' }}>Typer</span>
            </span>
          </div>
        </button>

        {/* Compact Icon Navigation */}
        <nav className="flex items-center gap-1 sm:gap-2" aria-label="Primary navigation">
          {streak.currentStreak > 0 && (
            <button
              type="button"
              onClick={onOpenStats}
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[var(--sub)] hover:text-[var(--text)] transition-colors"
              title="Daily streak & stats"
            >
              <span
                className="h-2 w-2 rounded-full"
                style={{ backgroundColor: 'var(--main)' }}
              />
              <span>{streak.currentStreak}d streak</span>
            </button>
          )}

          <NavIconButton
            icon={<Keyboard className="h-4 w-4" />}
            label="Test"
            onClick={onResetToTest}
          />
          <NavIconButton
            icon={<BarChart3 className="h-4 w-4" />}
            label="Stats & History"
            onClick={onOpenStats}
          />
          <NavIconButton
            icon={<Palette className="h-4 w-4" />}
            label={`Themes (${activeThemeName})`}
            onClick={onOpenThemes}
          />
          <NavIconButton
            icon={<Settings className="h-4 w-4" />}
            label="Settings"
            onClick={onOpenSettings}
          />
          <button
            type="button"
            onClick={onOpenCommandPalette}
            className="hidden sm:inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1.5 text-xs text-[var(--sub)] hover:text-[var(--text)] transition-colors"
            style={{
              backgroundColor: 'var(--bg-alt)',
              borderColor: 'color-mix(in srgb, var(--sub) 22%, transparent)',
            }}
            title="Command Palette (Esc or Ctrl+K)"
          >
            <Command className="h-3.5 w-3.5" />
            <span>Esc</span>
          </button>
        </nav>
      </div>
    </header>
  );
};

const NavIconButton: React.FC<{
  icon: React.ReactNode;
  label: string;
  onClick: () => void;
}> = ({ icon, label, onClick }) => (
  <button
    type="button"
    onClick={onClick}
    title={label}
    aria-label={label}
    className="flex h-9 w-9 items-center justify-center rounded-lg text-[var(--sub)] hover:text-[var(--text)] transition-colors hover:bg-[var(--bg-alt)]"
  >
    {icon}
  </button>
);

export default Header;
