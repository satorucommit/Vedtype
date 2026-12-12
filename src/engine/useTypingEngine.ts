import { useCallback, useEffect, useRef, useState } from 'react';
import { useSettings } from '@/settings/useSettings';
import {
  computeRhythmStability,
  getTopWeakKeys,
  KeyStatsMap,
  mergeSessionKeyStats,
} from './keyTelemetry';
import { soundEngine } from './soundEngine';
import {
  calculateAccuracy,
  calculateConsistency,
  calculateRawWpm,
  calculateWpm,
  evaluateWords,
  SecondSample,
  TestMode,
  TestSummary,
  WordEntry,
} from './typingEngine';
import {
  generateWordStream,
  pickQuote,
  QuoteLength,
  WORD_LIST_META,
  WordListId,
} from './wordLists';

export const TIME_PRESETS = [15, 30, 60, 120] as const;
export const WORD_PRESETS = [10, 25, 50, 100] as const;
export const QUOTE_LENGTHS: QuoteLength[] = ['all', 'short', 'medium', 'long'];

const MAX_EXTRA_CHARS = 12;

export interface TypingConfig {
  mode: TestMode;
  timeLimit: number;
  wordCount: number;
  quoteLength: QuoteLength;
  wordList: WordListId;
  punctuation: boolean;
  numbers: boolean;
  customText: string;
}

const DEFAULT_CUSTOM_TEXT =
  'Practice deliberate accuracy first, and typing speed will naturally follow with calm rhythm and clean muscle memory.';

export function useTypingEngine(onComplete?: (summary: TestSummary) => void) {
  const { settings } = useSettings();

  const [config, setConfig] = useState<TypingConfig>({
    mode: 'time',
    timeLimit: 30,
    wordCount: 25,
    quoteLength: 'all',
    wordList: 'english',
    punctuation: false,
    numbers: false,
    customText: DEFAULT_CUSTOM_TEXT,
  });

  const [words, setWords] = useState<WordEntry[]>([]);
  const [activeWordIndex, setActiveWordIndex] = useState(0);
  const [quoteAuthor, setQuoteAuthor] = useState<string | undefined>(undefined);

  const [status, setStatus] = useState<'idle' | 'running' | 'finished'>('idle');
  const [timeLeft, setTimeLeft] = useState<number>(config.timeLimit);
  const [elapsedSeconds, setElapsedSeconds] = useState<number>(0);

  const [liveWpm, setLiveWpm] = useState(0);
  const [liveAccuracy, setLiveAccuracy] = useState(100);
  const [flowCombo, setFlowCombo] = useState(0);
  const [rhythmScore, setRhythmScore] = useState(0);
  const [summary, setSummary] = useState<TestSummary | null>(null);
  const [lastTypedKey, setLastTypedKey] = useState<string | null>(null);

  // Refs for accurate timing and per-second sampling without stale closures
  const startTimeRef = useRef<number | null>(null);
  const lastKeystrokeAtRef = useRef<number | null>(null);
  const recentIntervalsRef = useRef<number[]>([]);
  const allIntervalsRef = useRef<number[]>([]);
  const sessionKeyStatsRef = useRef<KeyStatsMap>({});
  const flowComboRef = useRef(0);
  const peakFlowRef = useRef(0);
  const wordsRef = useRef<WordEntry[]>([]);
  const activeWordIndexRef = useRef(0);
  const keystrokesRef = useRef({ total: 0, correct: 0 });
  const secondWindowRef = useRef({ charsTyped: 0, errors: 0 });
  const samplesRef = useRef<SecondSample[]>([]);
  const initialWordsSnapshotRef = useRef<string[]>([]);
  const statusRef = useRef<'idle' | 'running' | 'finished'>('idle');
  const configRef = useRef(config);
  configRef.current = config;
  statusRef.current = status;

  const buildWordEntries = useCallback((cfg: TypingConfig, repeatTargets?: string[]) => {
    if (repeatTargets && repeatTargets.length > 0) {
      return repeatTargets.map((target) => ({ target, typed: '' }));
    }

    if (cfg.mode === 'zen') {
      return [{ target: '', typed: '' }];
    }

    if (cfg.mode === 'custom') {
      const tokens = cfg.customText.trim().split(/\s+/).filter(Boolean);
      const safeTokens = tokens.length > 0 ? tokens : DEFAULT_CUSTOM_TEXT.split(/\s+/);
      return safeTokens.map((target) => ({ target, typed: '' }));
    }

    if (cfg.mode === 'quote') {
      const q = pickQuote(cfg.quoteLength);
      setQuoteAuthor(q.author);
      return q.text.split(/\s+/).map((target) => ({ target, typed: '' }));
    }

    setQuoteAuthor(undefined);
    const count = cfg.mode === 'words' ? cfg.wordCount : 75;
    const stream = generateWordStream({
      wordList: cfg.wordList,
      count,
      punctuation: cfg.punctuation,
      numbers: cfg.numbers,
    });
    return stream.map((target) => ({ target, typed: '' }));
  }, []);

  const resetTest = useCallback(
    (overrideConfig?: Partial<TypingConfig>, repeatSameText = false) => {
      const nextCfg = overrideConfig ? { ...configRef.current, ...overrideConfig } : configRef.current;
      if (overrideConfig) {
        setConfig(nextCfg);
      }

      const entries = buildWordEntries(
        nextCfg,
        repeatSameText ? initialWordsSnapshotRef.current : undefined
      );
      if (!repeatSameText) {
        initialWordsSnapshotRef.current = entries.map((e) => e.target);
      }

      wordsRef.current = entries;
      activeWordIndexRef.current = 0;
      keystrokesRef.current = { total: 0, correct: 0 };
      secondWindowRef.current = { charsTyped: 0, errors: 0 };
      samplesRef.current = [];
      startTimeRef.current = null;
      lastKeystrokeAtRef.current = null;
      recentIntervalsRef.current = [];
      allIntervalsRef.current = [];
      sessionKeyStatsRef.current = {};
      flowComboRef.current = 0;
      peakFlowRef.current = 0;

      setWords(entries);
      setActiveWordIndex(0);
      setStatus('idle');
      setTimeLeft(nextCfg.timeLimit);
      setElapsedSeconds(0);
      setLiveWpm(0);
      setLiveAccuracy(100);
      setFlowCombo(0);
      setRhythmScore(0);
      setSummary(null);
      setLastTypedKey(null);
    },
    [buildWordEntries]
  );

  // Initialize on mount
  useEffect(() => {
    resetTest();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const finishTest = useCallback(
    (failedReason?: string) => {
      if (statusRef.current === 'finished') return;
      statusRef.current = 'finished';
      setStatus('finished');

      const cfg = configRef.current;
      const now = performance.now();
      const rawElapsed = startTimeRef.current
        ? Math.max(1, (now - startTimeRef.current) / 1000)
        : 1;
      const elapsed =
        cfg.mode === 'time' && !failedReason ? cfg.timeLimit : Number(rawElapsed.toFixed(1));

      let chars = evaluateWords(
        wordsRef.current,
        activeWordIndexRef.current,
        false
      );

      // In Zen mode there is no target text; all typed chars count as correct
      if (cfg.mode === 'zen') {
        const zenTyped = wordsRef.current.reduce((acc, w) => acc + w.typed.length, 0);
        const zenSpaces = Math.max(0, wordsRef.current.length - 1);
        chars = { correct: zenTyped + zenSpaces, incorrect: 0, extra: 0, missed: 0 };
      }

      const totalTypedAll =
        chars.correct + chars.incorrect + chars.extra;

      const finalWpm = calculateWpm(chars.correct, elapsed);
      const finalRaw = calculateRawWpm(totalTypedAll, elapsed);
      const finalAcc =
        cfg.mode === 'zen'
          ? 100
          : calculateAccuracy(keystrokesRef.current.correct, keystrokesRef.current.total);

      const samples = [...samplesRef.current];
      if (samples.length === 0) {
        samples.push({
          second: Math.max(1, Math.round(elapsed)),
          wpm: finalWpm,
          raw: finalRaw,
          errors: secondWindowRef.current.errors,
        });
      }

      // Merge session keystroke telemetry into persistent heatmap stats
      if (!failedReason && cfg.mode !== 'zen') {
        mergeSessionKeyStats(sessionKeyStatsRef.current);
      }

      const avgLatencyMs =
        allIntervalsRef.current.length > 0
          ? Math.round(
              allIntervalsRef.current.reduce((a, b) => a + b, 0) /
                allIntervalsRef.current.length
            )
          : undefined;
      const finalRhythmScore = computeRhythmStability(allIntervalsRef.current);
      const sessionWeakKeys = getTopWeakKeys(sessionKeyStatsRef.current, 3, 1).map(
        (item) => ({
          key: item.key,
          avgMs: item.avgMs,
          accuracyPct: item.accuracyPct,
        })
      );

      const wordListMeta = WORD_LIST_META.find((w) => w.id === cfg.wordList);
      const modeDetail =
        cfg.mode === 'time'
          ? `${cfg.timeLimit}s`
          : cfg.mode === 'words'
            ? `${cfg.wordCount} words`
            : cfg.mode === 'quote'
              ? cfg.quoteLength
              : cfg.mode;

      const result: TestSummary = {
        wpm: failedReason ? 0 : finalWpm,
        rawWpm: finalRaw,
        accuracy: finalAcc,
        consistency: calculateConsistency(samples),
        chars,
        elapsedSeconds: elapsed,
        samples,
        mode: cfg.mode,
        modeDetail,
        wordListLabel:
          cfg.mode === 'quote'
            ? 'Quotes'
            : cfg.mode === 'custom'
              ? 'Custom Text'
              : cfg.mode === 'zen'
                ? 'Zen'
                : wordListMeta?.label ?? 'English 200',
        quoteAuthor: cfg.mode === 'quote' ? quoteAuthor : undefined,
        failedReason,
        timestamp: Date.now(),
        avgLatencyMs,
        rhythmScore: finalRhythmScore,
        peakFlow: peakFlowRef.current,
        sessionWeakKeys,
      };

      setSummary(result);
      onComplete?.(result);
    },
    [onComplete, quoteAuthor]
  );

  // High-precision 1-second ticker while running
  useEffect(() => {
    if (status !== 'running') return;

    const interval = window.setInterval(() => {
      if (!startTimeRef.current) return;
      const elapsedSec = Math.floor((performance.now() - startTimeRef.current) / 1000);
      const currentSec = Math.max(1, elapsedSec);
      const cfg = configRef.current;

      setElapsedSeconds(currentSec);

      const chars =
        cfg.mode === 'zen'
          ? {
              correct:
                wordsRef.current.reduce((acc, w) => acc + w.typed.length, 0) +
                Math.max(0, wordsRef.current.length - 1),
              incorrect: 0,
              extra: 0,
              missed: 0,
            }
          : evaluateWords(wordsRef.current, activeWordIndexRef.current, false);

      const cumulativeWpm = calculateWpm(chars.correct, currentSec);
      const instantRaw = calculateRawWpm(secondWindowRef.current.charsTyped, 1);

      setLiveWpm(cumulativeWpm);
      setLiveAccuracy(
        cfg.mode === 'zen'
          ? 100
          : calculateAccuracy(keystrokesRef.current.correct, keystrokesRef.current.total)
      );

      // Push one sample per elapsed second
      if (samplesRef.current.length < currentSec) {
        samplesRef.current.push({
          second: currentSec,
          wpm: cumulativeWpm,
          raw: instantRaw,
          errors: secondWindowRef.current.errors,
        });
        secondWindowRef.current = { charsTyped: 0, errors: 0 };
      }

      if (cfg.mode === 'time') {
        const remaining = Math.max(0, cfg.timeLimit - currentSec);
        setTimeLeft(remaining);
        if (remaining <= 0) {
          finishTest();
        }
      }
    }, 250);

    return () => window.clearInterval(interval);
  }, [status, finishTest]);

  // Append extra words seamlessly in time mode as user approaches buffer end
  const ensureWordBuffer = useCallback((nextIndex: number) => {
    const cfg = configRef.current;
    if (cfg.mode !== 'time') return;
    if (wordsRef.current.length - nextIndex < 35) {
      const more = generateWordStream({
        wordList: cfg.wordList,
        count: 50,
        punctuation: cfg.punctuation,
        numbers: cfg.numbers,
      }).map((target) => ({ target, typed: '' }));
      wordsRef.current = [...wordsRef.current, ...more];
      initialWordsSnapshotRef.current = [
        ...initialWordsSnapshotRef.current,
        ...more.map((m) => m.target),
      ];
    }
  }, []);

  const handleCharInput = useCallback(
    (char: string) => {
      if (statusRef.current === 'finished') return;

      const nowPerf = performance.now();
      const deltaMs =
        lastKeystrokeAtRef.current !== null
          ? nowPerf - lastKeystrokeAtRef.current
          : null;
      lastKeystrokeAtRef.current = nowPerf;

      const cfg = configRef.current;
      if (statusRef.current === 'idle') {
        startTimeRef.current = nowPerf;
        statusRef.current = 'running';
        setStatus('running');
      }

      setLastTypedKey(char);
      const idx = activeWordIndexRef.current;
      const currentWord = wordsRef.current[idx];
      if (!currentWord) return;

      // Spacebar handling
      if (char === ' ') {
        if (cfg.mode === 'zen') {
          if (currentWord.typed.length === 0) return;
          soundEngine.playKey(settings.soundPack, false);
          secondWindowRef.current.charsTyped++;
          wordsRef.current = [...wordsRef.current, { target: '', typed: '' }];
          activeWordIndexRef.current = idx + 1;
          setWords([...wordsRef.current]);
          setActiveWordIndex(idx + 1);
          return;
        }

        // Prevent accidental double-space on an empty word
        if (currentWord.typed.length === 0) return;

        // Stop on error (word mode): block advancing until current word matches target
        if (
          settings.stopOnError === 'word' &&
          currentWord.typed !== currentWord.target
        ) {
          soundEngine.playKey(settings.soundPack, true);
          return;
        }

        // Expert difficulty: fail test if leaving an incorrect/incomplete word
        if (
          settings.difficulty === 'expert' &&
          currentWord.typed !== currentWord.target
        ) {
          soundEngine.playKey(settings.soundPack, true);
          finishTest('Expert mode: word contained an error.');
          return;
        }

        const isSpaceCorrect = currentWord.typed === currentWord.target;
        keystrokesRef.current.total++;
        if (isSpaceCorrect) keystrokesRef.current.correct++;
        secondWindowRef.current.charsTyped++;
        soundEngine.playKey(settings.soundPack, false);

        const nextIdx = idx + 1;
        if (nextIdx >= wordsRef.current.length) {
          activeWordIndexRef.current = nextIdx;
          setActiveWordIndex(nextIdx);
          finishTest();
          return;
        }

        ensureWordBuffer(nextIdx);
        activeWordIndexRef.current = nextIdx;
        setWords([...wordsRef.current]);
        setActiveWordIndex(nextIdx);
        return;
      }

      // Regular character input
      if (cfg.mode === 'zen') {
        soundEngine.playKey(settings.soundPack, false);
        secondWindowRef.current.charsTyped++;
        const updated = [...wordsRef.current];
        updated[idx] = { ...currentWord, typed: currentWord.typed + char };
        wordsRef.current = updated;
        setWords(updated);
        return;
      }

      const pos = currentWord.typed.length;
      if (pos >= currentWord.target.length + MAX_EXTRA_CHARS) {
        return;
      }

      const expectedChar = currentWord.target[pos];
      const isCorrect = expectedChar !== undefined && char === expectedChar;

      // Record per-keystroke latency & accuracy telemetry (a-z)
      const clampedDelta =
        deltaMs !== null && deltaMs >= 25 && deltaMs <= 1400 ? deltaMs : null;
      if (clampedDelta !== null) {
        allIntervalsRef.current.push(clampedDelta);
        recentIntervalsRef.current = [
          ...recentIntervalsRef.current.slice(-7),
          clampedDelta,
        ];
        const nextRhythm = computeRhythmStability(recentIntervalsRef.current);
        setRhythmScore(nextRhythm);
      }

      if (expectedChar && /^[a-z]$/i.test(expectedChar)) {
        const lk = expectedChar.toLowerCase();
        const prevRec = sessionKeyStatsRef.current[lk] ?? {
          hits: 0,
          misses: 0,
          totalMs: 0,
          samples: 0,
        };
        sessionKeyStatsRef.current[lk] = {
          hits: prevRec.hits + (isCorrect ? 1 : 0),
          misses: prevRec.misses + (isCorrect ? 0 : 1),
          totalMs: prevRec.totalMs + (clampedDelta ?? 0),
          samples: prevRec.samples + (clampedDelta !== null ? 1 : 0),
        };
      }

      // Update Flow Cadence streak: sustained accurate typing with steady rhythm
      if (isCorrect && (deltaMs === null || deltaMs < 950)) {
        flowComboRef.current += 1;
        if (flowComboRef.current > peakFlowRef.current) {
          peakFlowRef.current = flowComboRef.current;
        }
        setFlowCombo(flowComboRef.current);
      } else {
        flowComboRef.current = 0;
        setFlowCombo(0);
      }

      // Stop on error (letter mode): do not accept wrong character
      if (settings.stopOnError === 'letter' && !isCorrect) {
        keystrokesRef.current.total++;
        secondWindowRef.current.errors++;
        soundEngine.playKey(settings.soundPack, true);
        if (settings.difficulty === 'master') {
          finishTest('Master mode: missed a keystroke.');
        }
        return;
      }

      keystrokesRef.current.total++;
      if (isCorrect) {
        keystrokesRef.current.correct++;
      } else {
        secondWindowRef.current.errors++;
      }
      secondWindowRef.current.charsTyped++;
      soundEngine.playKey(settings.soundPack, !isCorrect);

      if (settings.difficulty === 'master' && !isCorrect) {
        finishTest('Master mode: missed a keystroke.');
        return;
      }

      const updated = [...wordsRef.current];
      updated[idx] = { ...currentWord, typed: currentWord.typed + char };
      wordsRef.current = updated;
      setWords(updated);

      // Update live accuracy immediately for snappy feedback
      setLiveAccuracy(
        calculateAccuracy(keystrokesRef.current.correct, keystrokesRef.current.total)
      );

      // Auto-complete words/quote/custom when the last word is typed accurately
      const isLastWord = idx === updated.length - 1;
      if (
        isLastWord &&
        (cfg.mode === 'words' || cfg.mode === 'quote' || cfg.mode === 'custom') &&
        updated[idx].typed === updated[idx].target
      ) {
        activeWordIndexRef.current = idx + 1;
        setActiveWordIndex(idx + 1);
        finishTest();
      }
    },
    [ensureWordBuffer, finishTest, settings.difficulty, settings.soundPack, settings.stopOnError]
  );

  const handleBackspace = useCallback(
    (ctrlWordDelete = false) => {
      if (statusRef.current === 'finished') return;
      const idx = activeWordIndexRef.current;
      const currentWord = wordsRef.current[idx];
      if (!currentWord) return;

      if (currentWord.typed.length > 0) {
        soundEngine.playKey(settings.soundPack, false);
        const updated = [...wordsRef.current];
        updated[idx] = {
          ...currentWord,
          typed: ctrlWordDelete ? '' : currentWord.typed.slice(0, -1),
        };
        wordsRef.current = updated;
        setWords(updated);
        return;
      }

      // Moving back to previous word
      if (idx > 0) {
        const prevWord = wordsRef.current[idx - 1];
        const prevWasIncorrect = prevWord.typed !== prevWord.target;
        if (settings.freedomMode || prevWasIncorrect || configRef.current.mode === 'zen') {
          soundEngine.playKey(settings.soundPack, false);
          activeWordIndexRef.current = idx - 1;
          setActiveWordIndex(idx - 1);
          if (ctrlWordDelete) {
            const updated = [...wordsRef.current];
            updated[idx - 1] = { ...prevWord, typed: '' };
            wordsRef.current = updated;
            setWords(updated);
          }
        }
      }
    },
    [settings.freedomMode, settings.soundPack]
  );

  return {
    config,
    words,
    activeWordIndex,
    quoteAuthor,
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
  };
}
