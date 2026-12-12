import React, { useCallback, useEffect, useState } from 'react';
import Header from '@/components/Header';
import Footer from '@/components/Footer';
import { ModeBar } from '@/components/ModeBar';
import { TypingViewport } from '@/components/TypingViewport';
import { ThemeModal } from '@/components/ThemeModal';
import { SettingsModal } from '@/components/SettingsModal';
import { CommandPalette } from '@/components/CommandPalette';
import { StatsModal } from '@/components/StatsModal';
import { CustomTextModal } from '@/components/CustomTextModal';
import { useTypingEngine, TypingConfig } from '@/engine/useTypingEngine';
import { TestSummary } from '@/engine/typingEngine';
import { ResultsView } from '@/results/ResultsView';
import {
  loadStreakData,
  recordTestResult,
  StreakData,
} from '@/results/historyStorage';
import { useTheme } from '@/themes/useTheme';

const Index = () => {
  const { activeTheme } = useTheme();

  const [themesOpen, setThemesOpen] = useState(false);
  const [settingsOpen, setSettingsOpen] = useState(false);
  const [paletteOpen, setPaletteOpen] = useState(false);
  const [statsOpen, setStatsOpen] = useState(false);
  const [customModalOpen, setCustomModalOpen] = useState(false);

  const [isNewPb, setIsNewPb] = useState(false);
  const [streak, setStreak] = useState<StreakData>(() => loadStreakData());
  const [mouseAwake, setMouseAwake] = useState(true);
  const [, setInputFocused] = useState(true);

  const handleTestComplete = useCallback((result: TestSummary) => {
    const outcome = recordTestResult(result);
    setIsNewPb(outcome.isNewPb);
    setStreak(outcome.streak);
  }, []);

  const {
    config,
    words,
    activeWordIndex,
    status,
    timeLeft,
    elapsedSeconds,
    liveWpm,
    liveAccuracy,
    flowCombo,
    rhythmScore,
    summary,
    lastTypedKey,
    resetTest,
    finishTest,
    handleCharInput,
    handleBackspace,
  } = useTypingEngine(handleTestComplete);

  const anyModalOpen =
    themesOpen || settingsOpen || paletteOpen || statsOpen || customModalOpen;

  // Focus mode: fade chrome out while typing, restore on significant mouse movement
  useEffect(() => {
    if (status === 'running') {
      setMouseAwake(false);
    } else {
      setMouseAwake(true);
    }
  }, [status]);

  useEffect(() => {
    if (status !== 'running') return;
    let lastX = 0;
    let lastY = 0;
    const onMouseMove = (e: MouseEvent) => {
      const dist = Math.hypot(e.clientX - lastX, e.clientY - lastY);
      if (dist > 28) {
        setMouseAwake(true);
      }
      lastX = e.clientX;
      lastY = e.clientY;
    };
    window.addEventListener('mousemove', onMouseMove, { passive: true });
    return () => window.removeEventListener('mousemove', onMouseMove);
  }, [status]);

  // Global keyboard shortcuts: Esc & Ctrl/Cmd+K open Command Palette
  useEffect(() => {
    const onGlobalKeyDown = (e: KeyboardEvent) => {
      if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
        e.preventDefault();
        setPaletteOpen((prev) => !prev);
        return;
      }

      if (e.key === 'Escape' && !anyModalOpen) {
        e.preventDefault();
        setPaletteOpen(true);
      }
    };
    window.addEventListener('keydown', onGlobalKeyDown);
    return () => window.removeEventListener('keydown', onGlobalKeyDown);
  }, [anyModalOpen]);

  const handleUpdateConfig = useCallback(
    (patch: Partial<TypingConfig>) => {
      setIsNewPb(false);
      resetTest(patch, false);
    },
    [resetTest]
  );

  const handleRestart = useCallback(() => {
    setIsNewPb(false);
    resetTest(undefined, false);
  }, [resetTest]);

  const handleRepeatSame = useCallback(() => {
    setIsNewPb(false);
    resetTest(undefined, true);
  }, [resetTest]);

  const handleDrillWeakKeys = useCallback(() => {
    setIsNewPb(false);
    const drillMode =
      config.mode === 'time' || config.mode === 'words' ? config.mode : 'words';
    resetTest({ mode: drillMode, wordList: 'adaptive' }, false);
  }, [config.mode, resetTest]);

  const focusFade = status === 'running' && !mouseAwake && !anyModalOpen;

  return (
    <div className="flex min-h-screen flex-col">
      <Header
        focusFade={focusFade}
        activeThemeName={activeTheme.name}
        streak={streak}
        onResetToTest={handleRestart}
        onOpenStats={() => setStatsOpen(true)}
        onOpenThemes={() => setThemesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenCommandPalette={() => setPaletteOpen(true)}
      />

      <main className="flex-1 flex flex-col items-center justify-center px-4 sm:px-6 py-4">
        <div
          className="w-full mx-auto flex flex-col items-center"
          style={{ maxWidth: 'var(--layout-max-width)' }}
        >
          {status !== 'finished' && (
            <ModeBar
              config={config}
              focusFade={focusFade}
              onUpdateConfig={handleUpdateConfig}
              onOpenCustomModal={() => setCustomModalOpen(true)}
            />
          )}

          {status === 'finished' && summary ? (
            <ResultsView
              summary={summary}
              isNewPb={isNewPb}
              onNextTest={handleRestart}
              onRepeatSame={handleRepeatSame}
              onDrillWeakKeys={handleDrillWeakKeys}
              onOpenHistory={() => setStatsOpen(true)}
            />
          ) : (
            <TypingViewport
              mode={config.mode}
              words={words}
              activeWordIndex={activeWordIndex}
              status={status}
              timeLeft={timeLeft}
              elapsedSeconds={elapsedSeconds}
              liveWpm={liveWpm}
              liveAccuracy={liveAccuracy}
              flowCombo={flowCombo}
              rhythmScore={rhythmScore}
              lastTypedKey={lastTypedKey}
              focusFade={focusFade}
              modalsOpen={anyModalOpen}
              onCharInput={handleCharInput}
              onBackspace={handleBackspace}
              onRestart={handleRestart}
              onFinishZen={() => finishTest()}
              onFocusChange={setInputFocused}
            />
          )}
        </div>
      </main>

      <Footer
        focusFade={focusFade}
        activeThemeName={activeTheme.name}
        onOpenThemes={() => setThemesOpen(true)}
      />

      {/* Modals & Command Palette */}
      <ThemeModal open={themesOpen} onOpenChange={setThemesOpen} />
      <SettingsModal open={settingsOpen} onOpenChange={setSettingsOpen} />
      <StatsModal
        open={statsOpen}
        onOpenChange={setStatsOpen}
        onStatsCleared={() => setStreak(loadStreakData())}
        onDrillWeakKeys={handleDrillWeakKeys}
      />
      <CustomTextModal
        open={customModalOpen}
        initialText={config.customText}
        onOpenChange={setCustomModalOpen}
        onApply={(customText) => handleUpdateConfig({ mode: 'custom', customText })}
      />
      <CommandPalette
        open={paletteOpen}
        onOpenChange={setPaletteOpen}
        onRestart={handleRestart}
        onUpdateConfig={handleUpdateConfig}
        onOpenThemes={() => setThemesOpen(true)}
        onOpenSettings={() => setSettingsOpen(true)}
        onOpenStats={() => setStatsOpen(true)}
        onOpenCustomText={() => setCustomModalOpen(true)}
      />
    </div>
  );
};

export default Index;
