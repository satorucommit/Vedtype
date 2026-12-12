import React from 'react';
import {
  AtSign,
  Hash,
  Clock,
  Type,
  Quote,
  Infinity as InfinityIcon,
  FileEdit,
  Globe,
  Crosshair,
} from 'lucide-react';
import {
  QUOTE_LENGTHS,
  TIME_PRESETS,
  TypingConfig,
  WORD_PRESETS,
} from '@/engine/useTypingEngine';
import { TestMode } from '@/engine/typingEngine';
import { WORD_LIST_META, WordListId } from '@/engine/wordLists';

interface ModeBarProps {
  config: TypingConfig;
  focusFade: boolean;
  onUpdateConfig: (patch: Partial<TypingConfig>) => void;
  onOpenCustomModal: () => void;
}

const MODES: { id: TestMode; label: string; icon: React.ReactNode }[] = [
  { id: 'time', label: 'time', icon: <Clock className="h-3.5 w-3.5" /> },
  { id: 'words', label: 'words', icon: <Type className="h-3.5 w-3.5" /> },
  { id: 'quote', label: 'quote', icon: <Quote className="h-3.5 w-3.5" /> },
  { id: 'zen', label: 'zen', icon: <InfinityIcon className="h-3.5 w-3.5" /> },
  { id: 'custom', label: 'custom', icon: <FileEdit className="h-3.5 w-3.5" /> },
];

export const ModeBar: React.FC<ModeBarProps> = ({
  config,
  focusFade,
  onUpdateConfig,
  onOpenCustomModal,
}) => {
  const showModifiers = config.mode === 'time' || config.mode === 'words';

  return (
    <div
      className={`ved-focus-fade w-full flex flex-col items-center gap-2.5 mb-6 ${
        focusFade ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      {/* Main compact pill toolbar */}
      <div
        className="flex flex-wrap items-center justify-center gap-1 rounded-xl px-3 py-1.5 text-xs sm:text-[13px] border"
        style={{
          backgroundColor: 'var(--bg-alt)',
          borderColor: 'color-mix(in srgb, var(--sub) 18%, transparent)',
        }}
        role="toolbar"
        aria-label="Test mode controls"
      >
        {/* Punctuation & Numbers toggles */}
        {showModifiers && (
          <>
            <ModeButton
              active={config.punctuation}
              onClick={() => onUpdateConfig({ punctuation: !config.punctuation })}
              title="Toggle punctuation"
            >
              <AtSign className="h-3.5 w-3.5" />
              <span>punctuation</span>
            </ModeButton>

            <ModeButton
              active={config.numbers}
              onClick={() => onUpdateConfig({ numbers: !config.numbers })}
              title="Toggle numbers"
            >
              <Hash className="h-3.5 w-3.5" />
              <span>numbers</span>
            </ModeButton>

            <Divider />
          </>
        )}

        {/* Mode selection */}
        {MODES.map((m) => (
          <ModeButton
            key={m.id}
            active={config.mode === m.id}
            onClick={() => {
              if (m.id === 'custom') {
                onUpdateConfig({ mode: 'custom' });
                onOpenCustomModal();
              } else {
                onUpdateConfig({ mode: m.id });
              }
            }}
          >
            {m.icon}
            <span>{m.label}</span>
          </ModeButton>
        ))}

        {/* Mode-specific sub-options */}
        {config.mode === 'time' && (
          <>
            <Divider />
            {TIME_PRESETS.map((t) => (
              <ModeButton
                key={t}
                active={config.timeLimit === t}
                onClick={() => onUpdateConfig({ timeLimit: t })}
              >
                <span>{t}</span>
              </ModeButton>
            ))}
          </>
        )}

        {config.mode === 'words' && (
          <>
            <Divider />
            {WORD_PRESETS.map((w) => (
              <ModeButton
                key={w}
                active={config.wordCount === w}
                onClick={() => onUpdateConfig({ wordCount: w })}
              >
                <span>{w}</span>
              </ModeButton>
            ))}
          </>
        )}

        {config.mode === 'quote' && (
          <>
            <Divider />
            {QUOTE_LENGTHS.map((len) => (
              <ModeButton
                key={len}
                active={config.quoteLength === len}
                onClick={() => onUpdateConfig({ quoteLength: len })}
              >
                <span>{len}</span>
              </ModeButton>
            ))}
          </>
        )}

        {config.mode === 'custom' && (
          <>
            <Divider />
            <ModeButton active={false} onClick={onOpenCustomModal}>
              <span>edit text</span>
            </ModeButton>
          </>
        )}
      </div>

      {/* Word list / language selector & Adaptive Weak-Key Coach pill */}
      {showModifiers && (
        <div className="flex flex-wrap items-center justify-center gap-3 text-xs text-[var(--sub)]">
          <div className="flex items-center gap-2">
            <Globe className="h-3.5 w-3.5" />
            <label htmlFor="ved-wordlist-select" className="sr-only">
              Word list
            </label>
            <select
              id="ved-wordlist-select"
              value={config.wordList}
              onChange={(e) =>
                onUpdateConfig({ wordList: e.target.value as WordListId })
              }
              className="rounded-md bg-transparent px-1.5 py-0.5 text-xs font-medium text-[var(--sub)] hover:text-[var(--text)] focus:outline-none cursor-pointer"
            >
              {WORD_LIST_META.map((list) => (
                <option
                  key={list.id}
                  value={list.id}
                  style={{ backgroundColor: 'var(--bg-elevated)', color: 'var(--text)' }}
                >
                  {list.label}
                </option>
              ))}
            </select>
          </div>

          <button
            type="button"
            onClick={() =>
              onUpdateConfig({
                wordList: config.wordList === 'adaptive' ? 'english' : 'adaptive',
              })
            }
            className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                config.wordList === 'adaptive'
                  ? 'color-mix(in srgb, var(--main) 16%, transparent)'
                  : 'var(--bg-alt)',
              color: config.wordList === 'adaptive' ? 'var(--main)' : 'var(--sub)',
            }}
            title="Practice words weighted toward your slowest and most-missed keys"
          >
            <Crosshair className="h-3.5 w-3.5" />
            <span>weak-key coach</span>
          </button>
        </div>
      )}
    </div>
  );
};

const ModeButton: React.FC<{
  active: boolean;
  onClick: () => void;
  title?: string;
  children: React.ReactNode;
}> = ({ active, onClick, title, children }) => (
  <button
    type="button"
    onClick={onClick}
    title={title}
    className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-1.5 font-medium transition-colors"
    style={{
      color: active ? 'var(--main)' : 'var(--sub)',
      backgroundColor: active
        ? 'color-mix(in srgb, var(--main) 12%, transparent)'
        : 'transparent',
    }}
  >
    {children}
  </button>
);

const Divider: React.FC = () => (
  <span
    className="mx-1 h-4 w-[1px] hidden sm:inline-block"
    style={{ backgroundColor: 'color-mix(in srgb, var(--sub) 30%, transparent)' }}
    aria-hidden="true"
  />
);
