/**
 * Pure TypeScript typing metrics & character evaluation utilities.
 */

export type TestMode = 'time' | 'words' | 'quote' | 'zen' | 'custom';

export interface WordEntry {
  target: string;
  typed: string;
}

export interface CharStats {
  correct: number;
  incorrect: number;
  extra: number;
  missed: number;
}

export interface SecondSample {
  second: number;
  wpm: number;
  raw: number;
  errors: number;
}

export interface TestSummary {
  wpm: number;
  rawWpm: number;
  accuracy: number;
  consistency: number;
  chars: CharStats;
  elapsedSeconds: number;
  samples: SecondSample[];
  mode: TestMode;
  modeDetail: string;
  wordListLabel: string;
  quoteAuthor?: string;
  failedReason?: string;
  timestamp: number;
  avgLatencyMs?: number;
  rhythmScore?: number;
  peakFlow?: number;
  sessionWeakKeys?: { key: string; avgMs: number; accuracyPct: number }[];
}

/**
 * Evaluates character breakdown across typed words.
 */
export function evaluateWords(
  words: WordEntry[],
  activeWordIndex: number,
  includeCurrentMissed = false
): CharStats {
  let correct = 0;
  let incorrect = 0;
  let extra = 0;
  let missed = 0;

  const limit = Math.min(activeWordIndex, words.length - 1);

  for (let w = 0; w <= limit; w++) {
    const { target, typed } = words[w];
    const isCompletedWord = w < activeWordIndex;

    if (!isCompletedWord && typed.length === 0) continue;

    const maxLen = Math.max(target.length, typed.length);
    let wordPerfect = typed.length === target.length;

    for (let i = 0; i < maxLen; i++) {
      if (i < typed.length && i < target.length) {
        if (typed[i] === target[i]) {
          correct++;
        } else {
          incorrect++;
          wordPerfect = false;
        }
      } else if (i >= target.length && i < typed.length) {
        extra++;
        wordPerfect = false;
      } else if (i >= typed.length && i < target.length) {
        if (isCompletedWord || includeCurrentMissed) {
          missed++;
          wordPerfect = false;
        }
      }
    }

    // Count space keystroke after completed words
    if (isCompletedWord) {
      if (wordPerfect) {
        correct++;
      } else {
        // Space still counts as a typed delimiter
        correct++;
      }
    }
  }

  return { correct, incorrect, extra, missed };
}

export function calculateWpm(correctChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(correctChars / 5 / minutes));
}

export function calculateRawWpm(totalTypedChars: number, elapsedSeconds: number): number {
  if (elapsedSeconds <= 0) return 0;
  const minutes = elapsedSeconds / 60;
  return Math.max(0, Math.round(totalTypedChars / 5 / minutes));
}

export function calculateAccuracy(correctKeystrokes: number, totalKeystrokes: number): number {
  if (totalKeystrokes <= 0) return 100;
  return Math.max(0, Math.min(100, Math.round((correctKeystrokes / totalKeystrokes) * 100)));
}

/**
 * Consistency based on coefficient of variation across per-second raw WPM samples.
 */
export function calculateConsistency(samples: SecondSample[]): number {
  if (samples.length < 2) return 100;
  const values = samples.map((s) => s.raw);
  const mean = values.reduce((acc, v) => acc + v, 0) / values.length;
  if (mean <= 0) return 0;
  const variance =
    values.reduce((acc, v) => acc + Math.pow(v - mean, 2), 0) / values.length;
  const stdDev = Math.sqrt(variance);
  const cv = stdDev / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}
