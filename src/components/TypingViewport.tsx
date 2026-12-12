import React, { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { RotateCcw, Check, Activity } from 'lucide-react';
import { TestMode, WordEntry } from '@/engine/typingEngine';
import { useSettings } from '@/settings/useSettings';
import { Keymap } from './Keymap';

interface TypingViewportProps {
  mode: TestMode;
  words: WordEntry[];
  activeWordIndex: number;
  status: 'idle' | 'running' | 'finished';
  timeLeft: number;
  elapsedSeconds: number;
  liveWpm: number;
  liveAccuracy: number;
  flowCombo: number;
  rhythmScore: number;
  lastTypedKey: string | null;
  focusFade: boolean;
  modalsOpen?: boolean;
  onCharInput: (char: string) => void;
  onBackspace: (ctrlWordDelete: boolean) => void;
  onRestart: () => void;
  onFinishZen: () => void;
  onFocusChange: (focused: boolean) => void;
}

export const TypingViewport: React.FC<TypingViewportProps> = ({
  mode,
  words,
  activeWordIndex,
  status,
  timeLeft,
  elapsedSeconds,
  liveWpm,
  liveAccuracy,
  flowCombo,
  rhythmScore,
  lastTypedKey,
  focusFade,
  modalsOpen = false,
  onCharInput,
  onBackspace,
  onRestart,
  onFinishZen,
  onFocusChange,
}) => {
  const { settings } = useSettings();
  const inputRef = useRef<HTMLInputElement>(null);
  const wordsContainerRef = useRef<HTMLDivElement>(null);
  const activeWordRef = useRef<HTMLDivElement>(null);
  const activeAnchorRef = useRef<HTMLSpanElement>(null);

  const [isFocused, setIsFocused] = useState(true);
  const [showFocusOverlay, setShowFocusOverlay] = useState(false);
  const [scrollOffsetY, setScrollOffsetY] = useState(0);
  const [caretPos, setCaretPos] = useState({ left: 0, top: 0, height: 32, width: 14 });
  const [lineHeightPx, setLineHeightPx] = useState(44);
  const [tabPressed, setTabPressed] = useState(false);

  const focusInput = () => {
    inputRef.current?.focus({ preventScroll: true });
  };

  const hasWords = words.length > 0;
  const isIdle = status === 'idle';

  useEffect(() => {
    if (hasWords && isIdle && !modalsOpen) {
      focusInput();
    }
  }, [hasWords, isIdle, modalsOpen]);

  // Only show the blur/focus prompt if unfocused for 15 seconds continuously
  useEffect(() => {
    if (isFocused || modalsOpen) {
      setShowFocusOverlay(false);
      return;
    }

    const timer = window.setTimeout(() => {
      setShowFocusOverlay(true);
    }, 15000);

    return () => window.clearTimeout(timer);
  }, [isFocused, modalsOpen]);

  // Allow resuming typing from anywhere on the page when no modal/form field is active
  useEffect(() => {
    if (isFocused || modalsOpen || status === 'finished') return;

    const onWindowKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (
        tag === 'INPUT' ||
        tag === 'TEXTAREA' ||
        tag === 'SELECT' ||
        target?.isContentEditable
      ) {
        return;
      }

      if (e.ctrlKey || e.metaKey || e.altKey) return;

      if (e.key.length === 1) {
        e.preventDefault();
        setShowFocusOverlay(false);
        focusInput();
        onCharInput(e.key);
      }
    };

    window.addEventListener('keydown', onWindowKeyDown);
    return () => window.removeEventListener('keydown', onWindowKeyDown);
  }, [isFocused, modalsOpen, status, onCharInput]);

  // Measure caret coordinates and 3-line viewport scrolling cleanly with zero layout shift
  const measureCaretAndScroll = useRef<() => void>(() => {});
  measureCaretAndScroll.current = () => {
    const container = wordsContainerRef.current;
    const wordEl = activeWordRef.current;
    if (!container || !wordEl) return;

    const computed = window.getComputedStyle(container);
    const lh = parseFloat(computed.lineHeight) || 44;
    setLineHeightPx(lh);

    // Keep active line on row 1 (or row 0 initially) so upcoming lines stay visible
    const wordTop = wordEl.offsetTop;
    const targetOffset = wordTop > lh * 1.1 ? wordTop - lh : 0;
    setScrollOffsetY(targetOffset);

    const anchor = activeAnchorRef.current;
    const fallbackGlyphWidth = Math.max(
      10,
      wordEl.querySelector('span')?.offsetWidth || Math.round(lh * 0.42)
    );

    if (anchor) {
      // Walk offsetParent up to container so coordinates are always relative to wordsContainer
      let left = anchor.offsetLeft;
      let top = anchor.offsetTop;
      let parent = anchor.offsetParent as HTMLElement | null;
      while (parent && parent !== container) {
        left += parent.offsetLeft;
        top += parent.offsetTop;
        parent = parent.offsetParent as HTMLElement | null;
      }

      setCaretPos({
        left,
        top: top - targetOffset,
        height: anchor.offsetHeight || lh * 0.8,
        width: anchor.offsetWidth > 0 ? anchor.offsetWidth : fallbackGlyphWidth,
      });
    } else {
      setCaretPos({
        left: wordEl.offsetLeft,
        top: wordEl.offsetTop - targetOffset,
        height: lh * 0.8,
        width: fallbackGlyphWidth,
      });
    }
  };

  useLayoutEffect(() => {
    measureCaretAndScroll.current();
  }, [words, activeWordIndex, settings.fontSize, settings.fontFamily, settings.layoutWidth]);

  useEffect(() => {
    const container = wordsContainerRef.current;
    if (!container || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => measureCaretAndScroll.current());
    observer.observe(container);
    return () => observer.disconnect();
  }, []);

  // Clear Tab-restart latch after 1.5s
  useEffect(() => {
    if (!tabPressed) return;
    const timer = window.setTimeout(() => setTabPressed(false), 1500);
    return () => window.clearTimeout(timer);
  }, [tabPressed]);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Tab') {
      e.preventDefault();
      setTabPressed(true);
      return;
    }

    if (e.key === 'Enter') {
      if (tabPressed) {
        e.preventDefault();
        setTabPressed(false);
        onRestart();
        return;
      }
      if (mode === 'zen' && e.shiftKey) {
        e.preventDefault();
        onFinishZen();
        return;
      }
    }

    if (e.key === 'Backspace') {
      e.preventDefault();
      setTabPressed(false);
      onBackspace(e.ctrlKey || e.metaKey || e.altKey);
      return;
    }

    if (e.ctrlKey || e.metaKey || e.altKey) {
      return;
    }

    if (e.key.length === 1) {
      e.preventDefault();
      setTabPressed(false);
      onCharInput(e.key);
    }
  };

  // Fallback for mobile virtual keyboards (Android/iOS) that fire onChange with empty key
  const handleMobileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    const val = e.target.value;
    if (!val) return;
    for (const ch of val) {
      onCharInput(ch);
    }
    e.target.value = '';
  };

  const currentWord = words[activeWordIndex];
  const expectedKey =
    mode === 'zen'
      ? null
      : currentWord
        ? currentWord.typed.length >= currentWord.target.length
          ? ' '
          : currentWord.target[currentWord.typed.length] ?? null
        : null;

  const progressLabel =
    mode === 'time'
      ? `${timeLeft}`
      : mode === 'zen'
        ? `${elapsedSeconds}s`
        : `${Math.min(activeWordIndex, words.length)}/${words.length}`;

  const viewportHeight = Math.round(lineHeightPx * 3 + 12);

  return (
    <div className="w-full flex flex-col items-center">
      {/* Live Telemetry Bar */}
      <div
        className="w-full flex items-center justify-between mb-3 min-h-[2.25rem] px-1"
        style={{ fontFamily: 'var(--typing-font)' }}
      >
        <div className="flex items-center gap-5 text-xl sm:text-2xl font-semibold tabular-nums">
          {settings.showTimer && (
            <span style={{ color: 'var(--main)' }} aria-live="polite">
              {progressLabel}
            </span>
          )}
          {settings.showLiveWpm && status === 'running' && (
            <span className="text-base sm:text-lg text-[var(--sub)]">
              {liveWpm} <span className="text-xs">wpm</span>
            </span>
          )}
          {settings.showLiveAcc && status === 'running' && mode !== 'zen' && (
            <span className="text-base sm:text-lg text-[var(--sub)]">
              {liveAccuracy}% <span className="text-xs">acc</span>
            </span>
          )}
          {status === 'running' && flowCombo >= 10 && mode !== 'zen' && (
            <span
              className="hidden sm:inline-flex items-center gap-1.5 rounded-md px-2 py-0.5 text-xs font-sans font-medium"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--main) 14%, transparent)',
                color: 'var(--main)',
              }}
              title="Consecutive accurate keystrokes & rhythm cadence"
            >
              <Activity className="h-3.5 w-3.5" />
              <span>
                {flowCombo >= 30 ? 'deep flow' : 'flow'} · {flowCombo}
                {rhythmScore > 0 ? ` (${rhythmScore}%)` : ''}
              </span>
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {mode === 'zen' && status === 'running' && (
            <button
              type="button"
              onClick={onFinishZen}
              className="inline-flex items-center gap-1.5 rounded-md px-2.5 py-1 text-xs font-sans font-medium transition-colors"
              style={{
                backgroundColor: 'var(--bg-alt)',
                color: 'var(--main)',
              }}
            >
              <Check className="h-3.5 w-3.5" /> Finish (Shift+Enter)
            </button>
          )}
          {tabPressed && (
            <span
              className="rounded px-2 py-0.5 text-xs font-sans animate-fade-in"
              style={{
                backgroundColor: 'var(--bg-alt)',
                color: 'var(--main)',
              }}
            >
              Press Enter to restart
            </span>
          )}
        </div>
      </div>

      {/* Fixed 3-Line Word Container (zero layout shift) */}
      <div
        className="relative w-full cursor-text select-none rounded-xl py-2"
        style={{ height: `${viewportHeight}px` }}
        onClick={focusInput}
      >
        {/* Hidden input capturing desktop + mobile keyboard input */}
        <input
          ref={inputRef}
          type="text"
          value=""
          onChange={handleMobileInput}
          onKeyDown={handleKeyDown}
          onFocus={() => {
            setIsFocused(true);
            onFocusChange(true);
          }}
          onBlur={() => {
            setIsFocused(false);
            onFocusChange(false);
          }}
          aria-label="Typing input"
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          spellCheck={false}
          className="absolute inset-0 h-full w-full opacity-0 cursor-text z-10"
        />

        {/* Words Clip Viewport */}
        <div
          className={`relative h-full w-full overflow-hidden transition-all duration-200 ${
            showFocusOverlay ? 'blur-[4px] opacity-40' : 'opacity-100'
          }`}
        >
          {/* Smooth Caret Overlay */}
          {settings.caretStyle !== 'off' && !showFocusOverlay && (
            <CaretOverlay
              left={caretPos.left}
              top={caretPos.top}
              height={caretPos.height}
              width={caretPos.width}
              styleMode={settings.caretStyle}
              smooth={settings.smoothCaret && settings.animations}
              isIdle={status === 'idle'}
            />
          )}

          {/* Scrolling Words Flow */}
          <div
            ref={wordsContainerRef}
            className="relative flex flex-wrap gap-x-[0.55em] gap-y-[0.22em] leading-[1.55] transition-transform duration-150 ease-out"
            style={{
              fontFamily: 'var(--typing-font)',
              fontSize: 'var(--typing-font-size)',
              transform: `translateY(-${scrollOffsetY}px)`,
            }}
          >
            {words.map((word, wIdx) => {
              const isCurrentWord = wIdx === activeWordIndex;
              const isPastWord = wIdx < activeWordIndex;
              const hasWordError =
                isPastWord &&
                mode !== 'zen' &&
                !settings.blindMode &&
                word.typed !== word.target;

              return (
                <div
                  key={wIdx}
                  ref={isCurrentWord ? activeWordRef : undefined}
                  className={`inline-flex items-baseline ${
                    hasWordError ? 'underline decoration-2 underline-offset-4' : ''
                  }`}
                  style={
                    hasWordError ? { textDecorationColor: 'var(--err)' } : undefined
                  }
                >
                  {mode === 'zen' ? (
                    <>
                      {word.typed.split('').map((ch, cIdx) => (
                        <span key={cIdx} style={{ color: 'var(--text)' }}>
                          {ch}
                        </span>
                      ))}
                      {isCurrentWord && (
                        <span ref={activeAnchorRef} className="inline-block w-0">
                          &#8203;
                        </span>
                      )}
                    </>
                  ) : (
                    <StandardWord
                      word={word}
                      isCurrentWord={isCurrentWord}
                      isPastWord={isPastWord}
                      blindMode={settings.blindMode}
                      activeAnchorRef={isCurrentWord ? activeAnchorRef : undefined}
                    />
                  )}
                </div>
              );
            })}
          </div>
        </div>

        {/* Click-to-focus overlay (shown only after 15s unfocused) */}
        {showFocusOverlay && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center animate-fade-in">
            <span
              className="rounded-lg px-4 py-2 text-sm font-medium shadow-sm"
              style={{
                backgroundColor: 'var(--bg-elevated)',
                color: 'var(--text)',
              }}
            >
              Click here or press any key to focus
            </span>
          </div>
        )}
      </div>

      {/* Quick Restart Button below typing field */}
      <div
        className={`ved-focus-fade mt-6 flex items-center justify-center ${
          focusFade ? 'opacity-25 hover:opacity-100' : 'opacity-100'
        }`}
      >
        <button
          type="button"
          onClick={() => {
            onRestart();
            focusInput();
          }}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2 text-sm text-[var(--sub)] hover:text-[var(--text)] hover:bg-[var(--bg-alt)] transition-colors"
          title="Restart test (Tab + Enter)"
        >
          <RotateCcw className="h-4 w-4" />
          <span className="sr-only sm:not-sr-only">Restart</span>
        </button>
      </div>

      {/* Optional Live Keymap */}
      {settings.showKeymap && (
        <Keymap expectedKey={expectedKey} lastTypedKey={lastTypedKey} />
      )}
    </div>
  );
};

const StandardWord: React.FC<{
  word: WordEntry;
  isCurrentWord: boolean;
  isPastWord: boolean;
  blindMode: boolean;
  activeAnchorRef?: React.RefObject<HTMLSpanElement>;
}> = ({ word, isCurrentWord, isPastWord, blindMode, activeAnchorRef }) => {
  const { target, typed } = word;
  const extraChars = typed.length > target.length ? typed.slice(target.length) : '';
  const caretAtEnd = isCurrentWord && typed.length >= target.length;

  return (
    <>
      {target.split('').map((expectedChar, cIdx) => {
        const typedChar = typed[cIdx];
        const isCaretHere = isCurrentWord && cIdx === typed.length;

        let color = 'var(--sub)';
        if (typedChar !== undefined) {
          if (blindMode) {
            color = 'var(--text)';
          } else {
            color = typedChar === expectedChar ? 'var(--text)' : 'var(--err)';
          }
        } else if (isPastWord && !blindMode) {
          // Missed letter in completed word
          color = 'color-mix(in srgb, var(--sub) 55%, transparent)';
        }

        return (
          <span
            key={cIdx}
            ref={isCaretHere ? activeAnchorRef : undefined}
            style={{ color }}
          >
            {expectedChar}
          </span>
        );
      })}

      {extraChars.split('').map((extraCh, eIdx) => (
        <span
          key={`extra-${eIdx}`}
          style={{
            color: blindMode ? 'var(--text)' : 'var(--err-extra)',
          }}
        >
          {extraCh}
        </span>
      ))}

      {caretAtEnd && (
        <span ref={activeAnchorRef} className="inline-block w-0">
          &#8203;
        </span>
      )}
    </>
  );
};

const CaretOverlay: React.FC<{
  left: number;
  top: number;
  height: number;
  width: number;
  styleMode: 'line' | 'block' | 'underline' | 'outline';
  smooth: boolean;
  isIdle: boolean;
}> = ({ left, top, height, width, styleMode, smooth, isIdle }) => {
  const baseStyle: React.CSSProperties = {
    position: 'absolute',
    left: 0,
    top: 0,
    transform: `translate3d(${left}px, ${top}px, 0)`,
    transition: smooth ? 'transform 90ms cubic-bezier(0.22, 1, 0.36, 1)' : 'none',
    pointerEvents: 'none',
    zIndex: 5,
  };

  if (styleMode === 'line') {
    return (
      <span
        className={isIdle ? 'ved-caret-blink' : ''}
        style={{
          ...baseStyle,
          width: '2.5px',
          height: `${height}px`,
          backgroundColor: 'var(--main)',
          borderRadius: '2px',
        }}
      />
    );
  }

  if (styleMode === 'underline') {
    return (
      <span
        className={isIdle ? 'ved-caret-blink' : ''}
        style={{
          ...baseStyle,
          width: `${width}px`,
          height: '3px',
          transform: `translate3d(${left}px, ${top + height - 2}px, 0)`,
          backgroundColor: 'var(--main)',
          borderRadius: '2px',
        }}
      />
    );
  }

  if (styleMode === 'outline') {
    return (
      <span
        className={isIdle ? 'ved-caret-blink' : ''}
        style={{
          ...baseStyle,
          width: `${width}px`,
          height: `${height}px`,
          border: '2px solid var(--main)',
          borderRadius: '3px',
        }}
      />
    );
  }

  // block
  return (
    <span
      className={isIdle ? 'ved-caret-blink' : ''}
      style={{
        ...baseStyle,
        width: `${width}px`,
        height: `${height}px`,
        backgroundColor: 'color-mix(in srgb, var(--main) 32%, transparent)',
        borderRadius: '3px',
      }}
    />
  );
};
