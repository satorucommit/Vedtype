import React from 'react';
import { Palette } from 'lucide-react';

interface FooterProps {
  focusFade: boolean;
  activeThemeName: string;
  onOpenThemes: () => void;
}

const Footer: React.FC<FooterProps> = ({
  focusFade,
  activeThemeName,
  onOpenThemes,
}) => {
  return (
    <footer
      className={`ved-focus-fade w-full py-6 px-4 sm:px-6 mt-auto ${
        focusFade ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div
        className="mx-auto flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[var(--sub)]"
        style={{ maxWidth: 'var(--layout-max-width)' }}
      >
        <div className="flex flex-wrap items-center justify-center gap-3">
          <span className="inline-flex items-center gap-1">
            <Kbd>Tab</Kbd> + <Kbd>Enter</Kbd> <span>restart</span>
          </span>
          <span className="inline-flex items-center gap-1">
            <Kbd>Esc</Kbd> <span>command palette</span>
          </span>
        </div>

        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={onOpenThemes}
            className="inline-flex items-center gap-1.5 hover:text-[var(--text)] transition-colors"
            title="Switch theme"
          >
            <Palette className="h-3.5 w-3.5" style={{ color: 'var(--main)' }} />
            <span>{activeThemeName}</span>
          </button>
          <span>&copy; {new Date().getFullYear()} VedTyper</span>
        </div>
      </div>
    </footer>
  );
};

const Kbd: React.FC<{ children: React.ReactNode }> = ({ children }) => (
  <kbd
    className="rounded px-1.5 py-0.5 font-mono text-[11px] border"
    style={{
      backgroundColor: 'var(--bg-alt)',
      borderColor: 'color-mix(in srgb, var(--sub) 28%, transparent)',
      color: 'var(--text)',
    }}
  >
    {children}
  </kbd>
);

export default Footer;
