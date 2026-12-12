import React from 'react';
import {
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Award, Copy, Crosshair, History, RotateCcw, Repeat, AlertTriangle, Activity } from 'lucide-react';
import { TestSummary } from '@/engine/typingEngine';
import { toast } from 'sonner';

interface ResultsViewProps {
  summary: TestSummary;
  isNewPb: boolean;
  onNextTest: () => void;
  onRepeatSame: () => void;
  onDrillWeakKeys: () => void;
  onOpenHistory: () => void;
}

export const ResultsView: React.FC<ResultsViewProps> = ({
  summary,
  isNewPb,
  onNextTest,
  onRepeatSame,
  onDrillWeakKeys,
  onOpenHistory,
}) => {
  const handleCopySummary = async () => {
    const text = `VedTyper | ${summary.wpm} WPM | ${summary.accuracy}% acc | ${summary.rawWpm} raw | ${summary.consistency}% consistency (${summary.mode} ${summary.modeDetail})`;
    try {
      await navigator.clipboard.writeText(text);
      toast.success('Result summary copied to clipboard');
    } catch {
      toast.error('Could not access clipboard');
    }
  };

  return (
    <section
      aria-label="Test results"
      className="w-full animate-fade-in space-y-6 py-4"
    >
      {summary.failedReason && (
        <div
          className="flex items-center gap-3 rounded-lg border px-4 py-3 text-sm"
          style={{
            borderColor: 'var(--err)',
            backgroundColor: 'color-mix(in srgb, var(--err) 12%, transparent)',
            color: 'var(--err)',
          }}
        >
          <AlertTriangle className="h-4 w-4 shrink-0" />
          <span>{summary.failedReason}</span>
        </div>
      )}

      {/* Top row: Hero WPM/Accuracy + Per-second WPM Graph */}
      <div className="grid grid-cols-1 gap-6 md:grid-cols-[200px_1fr] items-center">
        <div className="flex flex-row md:flex-col gap-6 md:gap-4 justify-between md:justify-start">
          <div>
            <div className="flex items-center gap-2">
              <span className="text-sm font-medium lowercase tracking-wide text-[var(--sub)]">
                wpm
              </span>
              {isNewPb && (
                <span
                  className="inline-flex items-center gap-1 rounded px-1.5 py-0.5 text-[11px] font-semibold"
                  style={{
                    backgroundColor: 'color-mix(in srgb, var(--main) 20%, transparent)',
                    color: 'var(--main)',
                  }}
                >
                  <Award className="h-3 w-3" /> PB
                </span>
              )}
            </div>
            <p
              className="text-5xl sm:text-6xl font-bold leading-none tracking-tight tabular-nums mt-1"
              style={{ color: 'var(--main)', fontFamily: 'var(--typing-font)' }}
            >
              {summary.wpm}
            </p>
          </div>

          <div>
            <span className="text-sm font-medium lowercase tracking-wide text-[var(--sub)]">
              acc
            </span>
            <p
              className="text-4xl sm:text-5xl font-bold leading-none tracking-tight tabular-nums mt-1"
              style={{ color: 'var(--main)', fontFamily: 'var(--typing-font)' }}
            >
              {summary.accuracy}%
            </p>
          </div>
        </div>

        {/* Interactive per-second Recharts WPM & Raw chart */}
        <div
          className="h-56 w-full rounded-xl p-4 border"
          style={{
            backgroundColor: 'var(--bg-alt)',
            borderColor: 'color-mix(in srgb, var(--sub) 22%, transparent)',
          }}
        >
          <ResponsiveContainer width="100%" height="100%">
            <LineChart
              data={summary.samples}
              margin={{ top: 8, right: 12, left: -16, bottom: 0 }}
            >
              <CartesianGrid
                strokeDasharray="3 3"
                stroke="var(--sub)"
                strokeOpacity={0.18}
              />
              <XAxis
                dataKey="second"
                stroke="var(--sub)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                tickFormatter={(v) => `${v}s`}
              />
              <YAxis
                stroke="var(--sub)"
                fontSize={11}
                tickLine={false}
                axisLine={false}
                width={42}
              />
              <Tooltip
                contentStyle={{
                  backgroundColor: 'var(--bg-elevated)',
                  border: '1px solid color-mix(in srgb, var(--sub) 35%, transparent)',
                  borderRadius: '0.5rem',
                  color: 'var(--text)',
                  fontSize: '12px',
                }}
                labelFormatter={(label) => `Second ${label}s`}
              />
              <Line
                type="monotone"
                dataKey="raw"
                name="Raw WPM"
                stroke="var(--sub)"
                strokeWidth={2}
                strokeDasharray="4 4"
                dot={false}
                isAnimationActive={false}
              />
              <Line
                type="monotone"
                dataKey="wpm"
                name="WPM"
                stroke="var(--main)"
                strokeWidth={2.5}
                dot={(props) => {
                  const { cx, cy, payload } = props;
                  if (payload?.errors > 0 && cx !== undefined && cy !== undefined) {
                    return (
                      <circle
                        key={`err-${payload.second}`}
                        cx={cx}
                        cy={cy}
                        r={4}
                        fill="var(--err)"
                        stroke="var(--bg)"
                        strokeWidth={1.5}
                      />
                    );
                  }
                  return <g key={`ok-${payload?.second}`} />;
                }}
                activeDot={{ r: 5, fill: 'var(--main)' }}
                isAnimationActive={false}
              />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Secondary metrics row */}
      <div className="grid grid-cols-2 sm:grid-cols-5 gap-4 pt-2">
        <MetricCell
          label="test type"
          value={`${summary.mode} ${summary.modeDetail}`}
          subValue={summary.wordListLabel}
        />
        <MetricCell label="raw" value={String(summary.rawWpm)} />
        <MetricCell label="consistency" value={`${summary.consistency}%`} />
        <MetricCell
          label="characters"
          value={`${summary.chars.correct}/${summary.chars.incorrect}/${summary.chars.extra}/${summary.chars.missed}`}
          subValue="correct / wrong / extra / missed"
        />
        <MetricCell label="time" value={`${summary.elapsedSeconds}s`} />
      </div>

      {summary.quoteAuthor && (
        <p className="text-xs text-[var(--sub)] italic">
          Quote by <span className="text-[var(--text)] not-italic font-medium">{summary.quoteAuthor}</span>
        </p>
      )}

      {/* VedTyper Signature Rhythm & Weak-Key Telemetry Panel */}
      {(summary.avgLatencyMs !== undefined ||
        (summary.sessionWeakKeys && summary.sessionWeakKeys.length > 0)) && (
        <div
          className="rounded-xl border p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
          style={{
            backgroundColor: 'var(--bg-alt)',
            borderColor: 'color-mix(in srgb, var(--main) 25%, transparent)',
          }}
        >
          <div className="flex flex-wrap items-center gap-5 text-xs">
            <div className="flex items-center gap-2">
              <Activity className="h-4 w-4" style={{ color: 'var(--main)' }} />
              <span className="font-semibold text-[var(--text)]">
                Flow &amp; Key Coach
              </span>
            </div>
            {summary.avgLatencyMs !== undefined && (
              <span className="text-[var(--sub)]">
                avg latency:{' '}
                <strong className="text-[var(--text)] tabular-nums">
                  {summary.avgLatencyMs}ms
                </strong>
              </span>
            )}
            {summary.rhythmScore !== undefined && summary.rhythmScore > 0 && (
              <span className="text-[var(--sub)]">
                rhythm:{' '}
                <strong className="text-[var(--text)] tabular-nums">
                  {summary.rhythmScore}%
                </strong>
              </span>
            )}
            {summary.peakFlow !== undefined && summary.peakFlow > 0 && (
              <span className="text-[var(--sub)]">
                peak flow:{' '}
                <strong style={{ color: 'var(--main)' }} className="tabular-nums">
                  {summary.peakFlow} keys
                </strong>
              </span>
            )}
          </div>

          {summary.sessionWeakKeys && summary.sessionWeakKeys.length > 0 && (
            <div className="flex flex-wrap items-center gap-2">
              <span className="text-xs text-[var(--sub)]">focus keys:</span>
              {summary.sessionWeakKeys.map((wk) => (
                <span
                  key={wk.key}
                  className="inline-flex items-center gap-1.5 rounded-md border px-2 py-0.5 font-mono text-xs"
                  style={{
                    backgroundColor: 'var(--bg)',
                    borderColor:
                      wk.accuracyPct < 90
                        ? 'var(--err)'
                        : 'color-mix(in srgb, var(--sub) 30%, transparent)',
                  }}
                >
                  <strong className="uppercase" style={{ color: 'var(--main)' }}>
                    {wk.key}
                  </strong>
                  <span className="text-[var(--sub)]">
                    {wk.avgMs}ms · {wk.accuracyPct}%
                  </span>
                </span>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Action Buttons */}
      <div className="flex flex-wrap items-center justify-center gap-3 pt-4">
        <button
          type="button"
          onClick={onNextTest}
          className="inline-flex items-center gap-2 rounded-lg px-5 py-2.5 text-sm font-medium transition-opacity hover:opacity-90 focus-visible:ring-2"
          style={{
            backgroundColor: 'var(--main)',
            color: 'hsl(var(--primary-foreground))',
          }}
        >
          <RotateCcw className="h-4 w-4" />
          Next Test
        </button>

        <button
          type="button"
          onClick={onDrillWeakKeys}
          className="inline-flex items-center gap-2 rounded-lg border px-4 py-2.5 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'color-mix(in srgb, var(--main) 12%, var(--bg-alt))',
            borderColor: 'color-mix(in srgb, var(--main) 40%, transparent)',
            color: 'var(--main)',
          }}
          title="Generate a drill targeting your slowest and most-missed keys"
        >
          <Crosshair className="h-4 w-4" />
          Drill Weak Keys
        </button>

        <button
          type="button"
          onClick={onRepeatSame}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-alt)',
            color: 'var(--text)',
          }}
          title="Repeat exact same text"
        >
          <Repeat className="h-4 w-4 text-[var(--sub)]" />
          Repeat Text
        </button>

        <button
          type="button"
          onClick={handleCopySummary}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-alt)',
            color: 'var(--text)',
          }}
        >
          <Copy className="h-4 w-4 text-[var(--sub)]" />
          Copy Result
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-medium transition-colors"
          style={{
            backgroundColor: 'var(--bg-alt)',
            color: 'var(--text)',
          }}
        >
          <History className="h-4 w-4 text-[var(--sub)]" />
          History
        </button>
      </div>
    </section>
  );
};

const MetricCell: React.FC<{ label: string; value: string; subValue?: string }> = ({
  label,
  value,
  subValue,
}) => (
  <div
    className="rounded-lg p-3 border"
    style={{
      backgroundColor: 'var(--bg-alt)',
      borderColor: 'color-mix(in srgb, var(--sub) 18%, transparent)',
    }}
  >
    <p className="text-xs lowercase text-[var(--sub)]">{label}</p>
    <p
      className="text-xl font-semibold tabular-nums mt-0.5"
      style={{ color: 'var(--main)', fontFamily: 'var(--typing-font)' }}
    >
      {value}
    </p>
    {subValue && (
      <p className="text-[11px] text-[var(--sub)] mt-0.5 truncate" title={subValue}>
        {subValue}
      </p>
    )}
  </div>
);
