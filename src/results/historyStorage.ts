import { TestSummary } from '@/engine/typingEngine';

const HISTORY_KEY = 'vedtyper.history.v1';
const PB_KEY = 'vedtyper.personalBests.v1';
const STREAK_KEY = 'vedtyper.streak.v1';

export interface StreakData {
  currentStreak: number;
  lastTestDate: string | null; // YYYY-MM-DD
  totalTests: number;
  xp: number;
}

export function loadHistory(): TestSummary[] {
  try {
    const raw = localStorage.getItem(HISTORY_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function loadPersonalBests(): Record<string, number> {
  try {
    const raw = localStorage.getItem(PB_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function loadStreakData(): StreakData {
  try {
    const raw = localStorage.getItem(STREAK_KEY);
    if (!raw) return { currentStreak: 0, lastTestDate: null, totalTests: 0, xp: 0 };
    return JSON.parse(raw);
  } catch {
    return { currentStreak: 0, lastTestDate: null, totalTests: 0, xp: 0 };
  }
}

function getTodayIso(): string {
  return new Date().toISOString().slice(0, 10);
}

function getYesterdayIso(): string {
  const d = new Date();
  d.setDate(d.getDate() - 1);
  return d.toISOString().slice(0, 10);
}

/**
 * Saves a completed test result, updates personal bests & daily streak,
 * and returns whether this run achieved a new personal best.
 */
export function recordTestResult(summary: TestSummary): {
  isNewPb: boolean;
  previousPb: number;
  streak: StreakData;
} {
  if (summary.failedReason) {
    return { isNewPb: false, previousPb: 0, streak: loadStreakData() };
  }

  const history = loadHistory();
  const nextHistory = [summary, ...history].slice(0, 100);
  try {
    localStorage.setItem(HISTORY_KEY, JSON.stringify(nextHistory));
  } catch {
    // Ignore storage quota errors
  }

  // Personal Best key e.g. "time-30" or "words-25"
  const pbKey = `${summary.mode}-${summary.modeDetail}`;
  const pbs = loadPersonalBests();
  const previousPb = pbs[pbKey] ?? 0;
  const isNewPb = summary.wpm > previousPb && summary.accuracy >= 50;

  if (isNewPb) {
    pbs[pbKey] = summary.wpm;
    try {
      localStorage.setItem(PB_KEY, JSON.stringify(pbs));
    } catch {
      // Ignore storage quota errors
    }
  }

  // Streak & XP update
  const prevStreak = loadStreakData();
  const today = getTodayIso();
  const yesterday = getYesterdayIso();
  let nextStreakCount = prevStreak.currentStreak;

  if (prevStreak.lastTestDate !== today) {
    nextStreakCount =
      prevStreak.lastTestDate === yesterday ? prevStreak.currentStreak + 1 : 1;
  }

  const earnedXp = Math.max(10, Math.round(summary.elapsedSeconds * 1.5 + summary.wpm * 0.5));
  const streak: StreakData = {
    currentStreak: nextStreakCount,
    lastTestDate: today,
    totalTests: prevStreak.totalTests + 1,
    xp: prevStreak.xp + earnedXp,
  };

  try {
    localStorage.setItem(STREAK_KEY, JSON.stringify(streak));
  } catch {
    // Ignore storage quota errors
  }

  return { isNewPb, previousPb, streak };
}

export function clearAllStats(): void {
  try {
    localStorage.removeItem(HISTORY_KEY);
    localStorage.removeItem(PB_KEY);
    localStorage.removeItem(STREAK_KEY);
  } catch {
    // Ignore
  }
}
