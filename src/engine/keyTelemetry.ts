/**
 * VedTyper Keystroke Telemetry, Flow Cadence & Adaptive Weak-Key Engine.
 * Tracks per-key millisecond latency, error rates, and typing rhythm stability
 * to power a persistent QWERTY heatmap and personalized weak-key drills.
 */

const KEY_STATS_STORAGE_KEY = 'vedtyper.keyStats.v1';

export interface KeyStatRecord {
  hits: number;
  misses: number;
  totalMs: number;
  samples: number;
}

export type KeyStatsMap = Record<string, KeyStatRecord>;

export interface KeyHeatItem {
  key: string;
  avgMs: number;
  accuracyPct: number;
  attempts: number;
  weaknessScore: number;
  heatLevel: number; // 0 (fast/accurate) to 1 (slow/error-prone)
}

export interface SessionKeySnapshot {
  key: string;
  avgMs: number;
  accuracyPct: number;
  attempts: number;
}

const ALPHA_KEYS = 'abcdefghijklmnopqrstuvwxyz'.split('');

export function loadKeyStats(): KeyStatsMap {
  try {
    const raw = localStorage.getItem(KEY_STATS_STORAGE_KEY);
    if (!raw) return {};
    return JSON.parse(raw) || {};
  } catch {
    return {};
  }
}

export function clearKeyStats(): void {
  try {
    localStorage.removeItem(KEY_STATS_STORAGE_KEY);
  } catch {
    // Ignore storage errors
  }
}

export function mergeSessionKeyStats(session: KeyStatsMap): KeyStatsMap {
  const existing = loadKeyStats();
  const next: KeyStatsMap = { ...existing };

  for (const [rawKey, rec] of Object.entries(session)) {
    const k = rawKey.toLowerCase();
    if (!/^[a-z]$/.test(k)) continue;
    const prev = next[k] ?? { hits: 0, misses: 0, totalMs: 0, samples: 0 };
    next[k] = {
      hits: prev.hits + rec.hits,
      misses: prev.misses + rec.misses,
      totalMs: prev.totalMs + rec.totalMs,
      samples: prev.samples + rec.samples,
    };
  }

  try {
    localStorage.setItem(KEY_STATS_STORAGE_KEY, JSON.stringify(next));
  } catch {
    // Ignore storage quota errors
  }

  return next;
}

/**
 * Computes QWERTY heatmap items from either a single session or global history.
 */
export function buildKeyHeatmap(statsMap: KeyStatsMap): KeyHeatItem[] {
  const rawItems = ALPHA_KEYS.map((key) => {
    const rec = statsMap[key];
    if (!rec || rec.hits + rec.misses === 0) {
      return {
        key,
        avgMs: 0,
        accuracyPct: 100,
        attempts: 0,
        weaknessScore: 0,
        heatLevel: 0,
      };
    }

    const attempts = rec.hits + rec.misses;
    const missRate = rec.misses / attempts;
    const avgMs = rec.samples > 0 ? Math.round(rec.totalMs / rec.samples) : 0;
    const accuracyPct = Math.round((rec.hits / attempts) * 100);
    // Composite weakness: penalize error rate strongly, plus latency above 90ms baseline
    const weaknessScore = missRate * 650 + Math.max(0, avgMs - 90);

    return {
      key,
      avgMs,
      accuracyPct,
      attempts,
      weaknessScore,
      heatLevel: 0,
    };
  });

  const activeScores = rawItems
    .filter((item) => item.attempts > 0)
    .map((item) => item.weaknessScore);
  const maxScore = activeScores.length > 0 ? Math.max(...activeScores, 1) : 1;

  return rawItems.map((item) => ({
    ...item,
    heatLevel:
      item.attempts > 0
        ? Math.min(1, Math.max(0.08, item.weaknessScore / maxScore))
        : 0,
  }));
}

export function getTopWeakKeys(
  statsMap: KeyStatsMap,
  count = 4,
  minAttempts = 2
): KeyHeatItem[] {
  return buildKeyHeatmap(statsMap)
    .filter((item) => item.attempts >= minAttempts)
    .sort((a, b) => b.weaknessScore - a.weaknessScore)
    .slice(0, count);
}

/**
 * Computes rolling rhythm stability (0..100) from recent inter-keystroke intervals.
 */
export function computeRhythmStability(intervalsMs: number[]): number {
  if (intervalsMs.length < 4) return 0;
  const mean = intervalsMs.reduce((a, b) => a + b, 0) / intervalsMs.length;
  if (mean <= 0) return 0;
  const variance =
    intervalsMs.reduce((a, b) => a + Math.pow(b - mean, 2), 0) / intervalsMs.length;
  const cv = Math.sqrt(variance) / mean;
  return Math.max(0, Math.min(100, Math.round((1 - cv) * 100)));
}
