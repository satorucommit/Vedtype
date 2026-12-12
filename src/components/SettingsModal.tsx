import React from 'react';
import { RotateCcw, Sliders } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  CaretStyleOption,
  FONT_OPTIONS,
  FONT_SIZE_MAP,
  FontOption,
  FontSizeOption,
  LAYOUT_WIDTH_MAP,
  LayoutWidthOption,
  SoundPackOption,
  StopOnErrorOption,
  TestDifficultyOption,
} from '@/settings/types';
import { useSettings } from '@/settings/useSettings';

interface SettingsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const SettingsModal: React.FC<SettingsModalProps> = ({ open, onOpenChange }) => {
  const { settings, updateSetting, resetSettings } = useSettings();

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <Sliders className="h-5 w-5" style={{ color: 'var(--main)' }} />
            Settings
          </DialogTitle>
          <DialogDescription>
            Customize typing behavior, typography, caret style, sound, and layout.
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6 overflow-y-auto pr-2 py-2">
          {/* Typography & Layout */}
          <SettingsSection title="Typography & Layout">
            <SettingRow label="Font Family" hint="Monospace font used in the typing area">
              <div className="flex flex-wrap gap-1.5">
                {FONT_OPTIONS.map((f) => (
                  <OptionPill
                    key={f.value}
                    active={settings.fontFamily === f.value}
                    onClick={() => updateSetting('fontFamily', f.value as FontOption)}
                  >
                    {f.label}
                  </OptionPill>
                ))}
              </div>
            </SettingRow>

            <SettingRow label="Font Size" hint="Typing text scale">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(FONT_SIZE_MAP) as FontSizeOption[]).map((sz) => (
                  <OptionPill
                    key={sz}
                    active={settings.fontSize === sz}
                    onClick={() => updateSetting('fontSize', sz)}
                  >
                    {FONT_SIZE_MAP[sz].label}
                  </OptionPill>
                ))}
              </div>
            </SettingRow>

            <SettingRow label="Layout Width" hint="Maximum container width">
              <div className="flex flex-wrap gap-1.5">
                {(Object.keys(LAYOUT_WIDTH_MAP) as LayoutWidthOption[]).map((w) => (
                  <OptionPill
                    key={w}
                    active={settings.layoutWidth === w}
                    onClick={() => updateSetting('layoutWidth', w)}
                  >
                    {w}
                  </OptionPill>
                ))}
              </div>
            </SettingRow>
          </SettingsSection>

          {/* Caret & Motion */}
          <SettingsSection title="Caret & Motion">
            <SettingRow label="Caret Style" hint="Visual cursor shape while typing">
              <div className="flex flex-wrap gap-1.5">
                {(['line', 'block', 'underline', 'outline', 'off'] as CaretStyleOption[]).map(
                  (style) => (
                    <OptionPill
                      key={style}
                      active={settings.caretStyle === style}
                      onClick={() => updateSetting('caretStyle', style)}
                    >
                      {style}
                    </OptionPill>
                  )
                )}
              </div>
            </SettingRow>

            <ToggleRow
              label="Smooth Caret"
              hint="Glide caret smoothly between characters"
              checked={settings.smoothCaret}
              onChange={(v) => updateSetting('smoothCaret', v)}
            />

            <ToggleRow
              label="Animations"
              hint="Enable UI transitions and focus fade (respects reduced motion)"
              checked={settings.animations}
              onChange={(v) => updateSetting('animations', v)}
            />
          </SettingsSection>

          {/* Behavior */}
          <SettingsSection title="Test Behavior">
            <SettingRow label="Difficulty" hint="Expert fails on wrong word; Master fails on any typo">
              <div className="flex flex-wrap gap-1.5">
                {(['normal', 'expert', 'master'] as TestDifficultyOption[]).map((d) => (
                  <OptionPill
                    key={d}
                    active={settings.difficulty === d}
                    onClick={() => updateSetting('difficulty', d)}
                  >
                    {d}
                  </OptionPill>
                ))}
              </div>
            </SettingRow>

            <SettingRow label="Stop on Error" hint="Block progress until mistakes are corrected">
              <div className="flex flex-wrap gap-1.5">
                {(['off', 'word', 'letter'] as StopOnErrorOption[]).map((s) => (
                  <OptionPill
                    key={s}
                    active={settings.stopOnError === s}
                    onClick={() => updateSetting('stopOnError', s)}
                  >
                    {s}
                  </OptionPill>
                ))}
              </div>
            </SettingRow>

            <ToggleRow
              label="Blind Mode"
              hint="Hide error colors while typing; reveal on results"
              checked={settings.blindMode}
              onChange={(v) => updateSetting('blindMode', v)}
            />

            <ToggleRow
              label="Freedom Mode"
              hint="Allow backspacing into previously completed words"
              checked={settings.freedomMode}
              onChange={(v) => updateSetting('freedomMode', v)}
            />
          </SettingsSection>

          {/* Sound & Live Telemetry */}
          <SettingsSection title="Sound & Telemetry">
            <SettingRow label="Typing Sound" hint="Synthesized offline Web Audio feedback">
              <div className="flex flex-wrap gap-1.5">
                {(['off', 'mechanical', 'soft', 'typewriter'] as SoundPackOption[]).map(
                  (pack) => (
                    <OptionPill
                      key={pack}
                      active={settings.soundPack === pack}
                      onClick={() => updateSetting('soundPack', pack)}
                    >
                      {pack}
                    </OptionPill>
                  )
                )}
              </div>
            </SettingRow>

            <ToggleRow
              label="Live WPM"
              hint="Display real-time WPM counter while typing"
              checked={settings.showLiveWpm}
              onChange={(v) => updateSetting('showLiveWpm', v)}
            />

            <ToggleRow
              label="Live Accuracy"
              hint="Display real-time accuracy percentage"
              checked={settings.showLiveAcc}
              onChange={(v) => updateSetting('showLiveAcc', v)}
            />

            <ToggleRow
              label="Show Visual Keymap"
              hint="Highlight next expected key on a desktop QWERTY layout"
              checked={settings.showKeymap}
              onChange={(v) => updateSetting('showKeymap', v)}
            />
          </SettingsSection>
        </div>

        <div className="flex items-center justify-between border-t pt-3">
          <button
            type="button"
            onClick={resetSettings}
            className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs text-[var(--sub)] hover:text-[var(--err)] transition-colors"
          >
            <RotateCcw className="h-3.5 w-3.5" />
            Reset to Defaults
          </button>
          <button
            type="button"
            onClick={() => onOpenChange(false)}
            className="rounded-lg px-4 py-1.5 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--main)',
              color: 'hsl(var(--primary-foreground))',
            }}
          >
            Done
          </button>
        </div>
      </DialogContent>
    </Dialog>
  );
};

const SettingsSection: React.FC<{ title: string; children: React.ReactNode }> = ({
  title,
  children,
}) => (
  <div className="space-y-3">
    <h3
      className="text-xs font-semibold uppercase tracking-wider"
      style={{ color: 'var(--main)' }}
    >
      {title}
    </h3>
    <div className="space-y-3">{children}</div>
  </div>
);

const SettingRow: React.FC<{
  label: string;
  hint: string;
  children: React.ReactNode;
}> = ({ label, hint, children }) => (
  <div
    className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 rounded-lg p-3 border"
    style={{
      backgroundColor: 'var(--bg-alt)',
      borderColor: 'color-mix(in srgb, var(--sub) 18%, transparent)',
    }}
  >
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-[var(--sub)]">{hint}</p>
    </div>
    <div>{children}</div>
  </div>
);

const ToggleRow: React.FC<{
  label: string;
  hint: string;
  checked: boolean;
  onChange: (val: boolean) => void;
}> = ({ label, hint, checked, onChange }) => (
  <div
    className="flex items-center justify-between gap-4 rounded-lg p-3 border"
    style={{
      backgroundColor: 'var(--bg-alt)',
      borderColor: 'color-mix(in srgb, var(--sub) 18%, transparent)',
    }}
  >
    <div>
      <p className="text-sm font-medium">{label}</p>
      <p className="text-xs text-[var(--sub)]">{hint}</p>
    </div>
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      onClick={() => onChange(!checked)}
      className="relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors"
      style={{
        backgroundColor: checked
          ? 'var(--main)'
          : 'color-mix(in srgb, var(--sub) 35%, transparent)',
      }}
    >
      <span
        className={`inline-block h-4 w-4 transform rounded-full bg-white transition-transform ${
          checked ? 'translate-x-6' : 'translate-x-1'
        }`}
      />
    </button>
  </div>
);

const OptionPill: React.FC<{
  active: boolean;
  onClick: () => void;
  children: React.ReactNode;
}> = ({ active, onClick, children }) => (
  <button
    type="button"
    onClick={onClick}
    className="rounded-md px-2.5 py-1 text-xs font-medium capitalize transition-colors"
    style={{
      backgroundColor: active
        ? 'var(--main)'
        : 'color-mix(in srgb, var(--sub) 18%, transparent)',
      color: active ? 'hsl(var(--primary-foreground))' : 'var(--text)',
    }}
  >
    {children}
  </button>
);
