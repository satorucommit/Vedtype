import React from 'react';
import {
  CommandDialog,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
  CommandList,
} from '@/components/ui/command';
import { TIME_PRESETS, TypingConfig, WORD_PRESETS } from '@/engine/useTypingEngine';
import { WORD_LIST_META } from '@/engine/wordLists';
import { CaretStyleOption, SoundPackOption } from '@/settings/types';
import { useSettings } from '@/settings/useSettings';
import { useTheme } from '@/themes/useTheme';

interface CommandPaletteProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onRestart: () => void;
  onUpdateConfig: (patch: Partial<TypingConfig>) => void;
  onOpenThemes: () => void;
  onOpenSettings: () => void;
  onOpenStats: () => void;
  onOpenCustomText: () => void;
}

export const CommandPalette: React.FC<CommandPaletteProps> = ({
  open,
  onOpenChange,
  onRestart,
  onUpdateConfig,
  onOpenThemes,
  onOpenSettings,
  onOpenStats,
  onOpenCustomText,
}) => {
  const { themes, setTheme, previewTheme } = useTheme();
  const { updateSetting } = useSettings();

  const runAndClose = (fn: () => void) => {
    previewTheme(null);
    fn();
    onOpenChange(false);
  };

  return (
    <CommandDialog
      open={open}
      onOpenChange={(v) => {
        if (!v) previewTheme(null);
        onOpenChange(v);
      }}
    >
      <CommandInput placeholder="Type a command, mode, word list, or theme..." />
      <CommandList>
        <CommandEmpty>No matching commands found.</CommandEmpty>

        <CommandGroup heading="Actions">
          <CommandItem onSelect={() => runAndClose(onRestart)}>
            Restart Test
          </CommandItem>
          <CommandItem onSelect={() => runAndClose(onOpenThemes)}>
            Open Theme Picker & Custom Builder
          </CommandItem>
          <CommandItem onSelect={() => runAndClose(onOpenSettings)}>
            Open Settings
          </CommandItem>
          <CommandItem onSelect={() => runAndClose(onOpenStats)}>
            View Stats & History
          </CommandItem>
          <CommandItem
            onSelect={() =>
              runAndClose(() => {
                onUpdateConfig({ mode: 'custom' });
                onOpenCustomText();
              })
            }
          >
            Edit Custom Text
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Test Modes">
          {TIME_PRESETS.map((t) => (
            <CommandItem
              key={`time-${t}`}
              onSelect={() => runAndClose(() => onUpdateConfig({ mode: 'time', timeLimit: t }))}
            >
              Mode: Time {t}s
            </CommandItem>
          ))}
          {WORD_PRESETS.map((w) => (
            <CommandItem
              key={`words-${w}`}
              onSelect={() => runAndClose(() => onUpdateConfig({ mode: 'words', wordCount: w }))}
            >
              Mode: Words {w}
            </CommandItem>
          ))}
          <CommandItem onSelect={() => runAndClose(() => onUpdateConfig({ mode: 'quote' }))}>
            Mode: Quote
          </CommandItem>
          <CommandItem onSelect={() => runAndClose(() => onUpdateConfig({ mode: 'zen' }))}>
            Mode: Zen
          </CommandItem>
        </CommandGroup>

        <CommandGroup heading="Word Lists">
          {WORD_LIST_META.map((wl) => (
            <CommandItem
              key={wl.id}
              onSelect={() => runAndClose(() => onUpdateConfig({ wordList: wl.id }))}
            >
              Word List: {wl.label}
            </CommandItem>
          ))}
        </CommandGroup>

        <CommandGroup heading="Caret & Sound">
          {(['line', 'block', 'underline', 'outline', 'off'] as CaretStyleOption[]).map(
            (c) => (
              <CommandItem
                key={`caret-${c}`}
                onSelect={() => runAndClose(() => updateSetting('caretStyle', c))}
              >
                Caret Style: {c}
              </CommandItem>
            )
          )}
          {(['off', 'mechanical', 'soft', 'typewriter'] as SoundPackOption[]).map(
            (s) => (
              <CommandItem
                key={`sound-${s}`}
                onSelect={() => runAndClose(() => updateSetting('soundPack', s))}
              >
                Sound Pack: {s}
              </CommandItem>
            )
          )}
        </CommandGroup>

        <CommandGroup heading="Themes (hover to preview)">
          {themes.map((t) => (
            <CommandItem
              key={t.id}
              onMouseEnter={() => previewTheme(t)}
              onMouseLeave={() => previewTheme(null)}
              onSelect={() => runAndClose(() => setTheme(t.id))}
            >
              <span
                className="mr-2 inline-block h-3 w-3 rounded-full border"
                style={{ backgroundColor: t.colors.bg, borderColor: t.colors.main }}
              />
              Theme: {t.name}
            </CommandItem>
          ))}
        </CommandGroup>
      </CommandList>
    </CommandDialog>
  );
};
