import React, { useMemo, useState } from 'react';
import { Award, BarChart3, Crosshair, Flame, Trash2 } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  buildKeyHeatmap,
  clearKeyStats,
  getTopWeakKeys,
  loadKeyStats,
} from '@/engine/keyTelemetry';
import {
  clearAllStats,
  loadHistory,
  loadPersonalBests,
  loadStreakData,
} from '@/results/historyStorage';
import { toast } from 'sonner';

interface StatsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onStatsCleared?: () => void;
  onDrillWeakKeys?: () => void;
}

const HEATMAP_ROWS = [
  ['q', 'w', 'e', 'r', 't', 'y', 'u', 'i', 'o', 'p'],
  ['a', 's', 'd', 'f', 'g', 'h', 'j', 'k', 'l'],
  ['z', 'x', 'c', 'v', 'b', 'n', 'm'],
];

export const StatsModal: React.FC<StatsModalProps> = ({
  open,
  onOpenChange,
  onStatsCleared,
  onDrillWeakKeys,
}) => {
  const [tab, setTab] = useState<'overview' | 'heatmap'>('overview');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [, setRefreshTick] = useState(0);

  const history = loadHistory();
  const pbs = loadPersonalBests();
  const streak = loadStreakData();
  const keyStats = loadKeyStats();
  const level = Math.floor(streak.xp / 250) + 1;

  const heatmapItems = useMemo(() => buildKeyHeatmap(keyStats), [keyStats]);
  const heatmapByKey = useMemo(
    () => Object.fromEntries(heatmapItems.map((i) => [i.key, i])),
    [heatmapItems]
  );
  const weakKeys = useMemo(() => getTopWeakKeys(keyStats, 5, 2), [keyStats]);

  const activeKeyItem = selectedKey ? heatmapByKey[selectedKey] : weakKeys[0] ?? null;

  const handleClear = () => {
    clearAllStats();
    clearKeyStats();
    setRefreshTick((t) => t + 1);
    onStatsCleared?.();
    toast.success('Local typing history & key heatmap cleared');
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <BarChart3 className="h-5 w-5" style={{ color: 'var(--main)' }} />
            Stats &amp; Key Heatmap
          </DialogTitle>
          <DialogDescription>
            Stored locally in your browser. Identify slow keys and drill them directly.
          </DialogDescription>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b pb-3">
          <button
            type="button"
            onClick={() => setTab('overview')}
            className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                tab === 'overview'
                  ? 'color-mix(in srgb, var(--main) 18%, transparent)'
                  : 'transparent',
              color: tab === 'overview' ? 'var(--main)' : 'var(--sub)',
            }}
          >
            Overview &amp; History
          </button>
          <button
            type="button"
            onClick={() => setTab('heatmap')}
            className="rounded-lg px-3 py-1.5 text-xs font-medium transition-colors"
            style={{
              backgroundColor:
                tab === 'heatmap'
                  ? 'color-mix(in srgb, var(--main) 18%, transparent)'
                  : 'transparent',
              color: tab === 'heatmap' ? 'var(--main)' : 'var(--sub)',
            }}
          >
            Key Heatmap
          </button>
        </div>

        {tab === 'overview' ? (
          <div className="space-y-5 overflow-y-auto pr-1">
            {/* Summary Cards */}
            <div className="grid grid-cols-3 gap-3">
              <StatTile
                icon={<Flame className="h-4 w-4" style={{ color: 'var(--main)' }} />}
                label="Daily Streak"
                value={`${streak.currentStreak} days`}
              />
              <StatTile
                icon={<Award className="h-4 w-4" style={{ color: 'var(--main)' }} />}
                label={`Level ${level}`}
                value={`${streak.xp} XP`}
              />
              <StatTile
                icon={<BarChart3 className="h-4 w-4" style={{ color: 'var(--main)' }} />}
                label="Tests Completed"
                value={String(streak.totalTests)}
              />
            </div>

            {/* Personal Bests */}
            <div>
              <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sub)] mb-2">
                Personal Bests
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                {['time-15s', 'time-30s', 'time-60s', 'words-25 words'].map((key) => (
                  <div
                    key={key}
                    className="rounded-lg border p-3 text-center"
                    style={{
                      backgroundColor: 'var(--bg-alt)',
                      borderColor: 'color-mix(in srgb, var(--sub) 20%, transparent)',
                    }}
                  >
                    <p className="text-[11px] text-[var(--sub)]">{key}</p>
                    <p
                      className="text-2xl font-bold tabular-nums mt-0.5"
                      style={{ color: 'var(--main)', fontFamily: 'var(--typing-font)' }}
                    >
                      {pbs[key] ?? '—'}
                    </p>
                  </div>
                ))}
              </div>
            </div>

            {/* Recent History */}
            <div>
              <div className="flex items-center justify-between mb-2">
                <h3 className="text-xs font-semibold uppercase tracking-wider text-[var(--sub)]">
                  Recent Tests ({history.length})
                </h3>
                {(history.length > 0 || Object.keys(keyStats).length > 0) && (
                  <button
                    type="button"
                    onClick={handleClear}
                    className="inline-flex items-center gap-1 text-xs text-[var(--sub)] hover:text-[var(--err)] transition-colors"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Clear Data
                  </button>
                )}
              </div>

              {history.length === 0 ? (
                <p className="rounded-lg border p-6 text-center text-sm text-[var(--sub)]">
                  Complete a typing test to start tracking your progress.
                </p>
              ) : (
                <div className="rounded-lg border overflow-hidden">
                  <table className="w-full text-left text-xs">
                    <thead
                      className="text-[var(--sub)]"
                      style={{ backgroundColor: 'var(--bg-alt)' }}
                    >
                      <tr>
                        <th className="px-3 py-2 font-medium">WPM</th>
                        <th className="px-3 py-2 font-medium">Raw</th>
                        <th className="px-3 py-2 font-medium">Acc</th>
                        <th className="px-3 py-2 font-medium">Mode</th>
                        <th className="px-3 py-2 font-medium">When</th>
                      </tr>
                    </thead>
                    <tbody>
                      {history.slice(0, 15).map((item, idx) => (
                        <tr
                          key={`${item.timestamp}-${idx}`}
                          className="border-t"
                          style={{
                            borderColor: 'color-mix(in srgb, var(--sub) 15%, transparent)',
                          }}
                        >
                          <td
                            className="px-3 py-2 font-semibold tabular-nums"
                            style={{ color: 'var(--main)' }}
                          >
                            {item.wpm}
                          </td>
                          <td className="px-3 py-2 tabular-nums">{item.rawWpm}</td>
                          <td className="px-3 py-2 tabular-nums">{item.accuracy}%</td>
                          <td className="px-3 py-2 text-[var(--sub)]">
                            {item.mode} {item.modeDetail}
                          </td>
                          <td className="px-3 py-2 text-[var(--sub)]">
                            {new Date(item.timestamp).toLocaleDateString()}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </div>
          </div>
        ) : (
          <div className="space-y-4 overflow-y-auto pr-1">
            <p className="text-xs text-[var(--sub)]">
              Keys are shaded by your real millisecond latency and error rate across tests.
              Hover or tap any key to inspect it.
            </p>

            {/* QWERTY Heatmap */}
            <div
              className="flex flex-col items-center gap-1.5 rounded-xl border p-4"
              style={{
                backgroundColor: 'var(--bg-alt)',
                borderColor: 'color-mix(in srgb, var(--sub) 20%, transparent)',
              }}
            >
              {HEATMAP_ROWS.map((row, rIdx) => (
                <div key={rIdx} className="flex items-center gap-1.5">
                  {row.map((k) => {
                    const item = heatmapByKey[k];
                    const hasData = item && item.attempts > 0;
                    const heatPct = hasData ? Math.round(item.heatLevel * 65) : 0;
                    const bg = !hasData
                      ? 'var(--bg)'
                      : item.heatLevel > 0.55
                        ? `color-mix(in srgb, var(--err) ${heatPct}%, var(--bg))`
                        : `color-mix(in srgb, var(--main) ${Math.max(18, 55 - heatPct)}%, var(--bg))`;

                    return (
                      <button
                        key={k}
                        type="button"
                        onMouseEnter={() => setSelectedKey(k)}
                        onClick={() => setSelectedKey(k)}
                        className="flex h-10 w-8 sm:w-10 flex-col items-center justify-center rounded-md border font-mono transition-transform hover:scale-105"
                        style={{
                          backgroundColor: bg,
                          borderColor:
                            selectedKey === k
                              ? 'var(--text)'
                              : 'color-mix(in srgb, var(--sub) 28%, transparent)',
                        }}
                      >
                        <span className="text-xs font-bold uppercase">{k}</span>
                        <span className="text-[9px] text-[var(--sub)] leading-none mt-0.5">
                          {hasData ? `${item.avgMs}` : '—'}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>

            {/* Selected Key Inspector & Weakest Keys List */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div
                className="rounded-lg border p-3"
                style={{
                  backgroundColor: 'var(--bg-alt)',
                  borderColor: 'color-mix(in srgb, var(--sub) 20%, transparent)',
                }}
              >
                <p className="text-[11px] uppercase tracking-wider text-[var(--sub)]">
                  Key Telemetry
                </p>
                {activeKeyItem && activeKeyItem.attempts > 0 ? (
                  <div className="mt-2 flex items-center justify-between">
                    <span
                      className="text-2xl font-bold font-mono uppercase"
                      style={{ color: 'var(--main)' }}
                    >
                      {activeKeyItem.key}
                    </span>
                    <div className="text-right text-xs space-y-0.5">
                      <p>
                        Latency: <strong>{activeKeyItem.avgMs}ms</strong>
                      </p>
                      <p>
                        Accuracy: <strong>{activeKeyItem.accuracyPct}%</strong> ({activeKeyItem.attempts} hits)
                      </p>
                    </div>
                  </div>
                ) : (
                  <p className="mt-2 text-xs text-[var(--sub)]">
                    Complete at least one test to populate per-key telemetry.
                  </p>
                )}
              </div>

              <div
                className="rounded-lg border p-3 flex flex-col justify-between gap-2"
                style={{
                  backgroundColor: 'var(--bg-alt)',
                  borderColor: 'color-mix(in srgb, var(--sub) 20%, transparent)',
                }}
              >
                <div>
                  <p className="text-[11px] uppercase tracking-wider text-[var(--sub)]">
                    Priority Drill Targets
                  </p>
                  <div className="mt-1.5 flex flex-wrap gap-1.5">
                    {weakKeys.length > 0 ? (
                      weakKeys.map((wk) => (
                        <span
                          key={wk.key}
                          className="rounded border px-2 py-0.5 font-mono text-xs uppercase"
                          style={{
                            borderColor: 'var(--err)',
                            color: 'var(--text)',
                          }}
                        >
                          {wk.key} ({wk.avgMs}ms)
                        </span>
                      ))
                    ) : (
                      <span className="text-xs text-[var(--sub)]">
                        Default finger-stretch keys ready
                      </span>
                    )}
                  </div>
                </div>

                {onDrillWeakKeys && (
                  <button
                    type="button"
                    onClick={() => {
                      onOpenChange(false);
                      onDrillWeakKeys();
                    }}
                    className="inline-flex items-center justify-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-semibold"
                    style={{
                      backgroundColor: 'var(--main)',
                      color: 'hsl(var(--primary-foreground))',
                    }}
                  >
                    <Crosshair className="h-3.5 w-3.5" />
                    Start Weak-Key Drill
                  </button>
                )}
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const StatTile: React.FC<{
  icon: React.ReactNode;
  label: string;
  value: string;
}> = ({ icon, label, value }) => (
  <div
    className="rounded-lg border p-3"
    style={{
      backgroundColor: 'var(--bg-alt)',
      borderColor: 'color-mix(in srgb, var(--sub) 20%, transparent)',
    }}
  >
    <div className="flex items-center gap-1.5 text-xs text-[var(--sub)]">
      {icon}
      <span>{label}</span>
    </div>
    <p className="text-lg font-bold tabular-nums mt-1">{value}</p>
  </div>
);
