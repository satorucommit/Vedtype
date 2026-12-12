import React, { useMemo, useState } from 'react';
import { Check, Download, PaintBucket, Search, Trash2, Upload } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { ThemeColors, ThemeDefinition } from '@/themes/presets';
import { getContrastRatio, isValidHex } from '@/themes/themeManager';
import { useTheme } from '@/themes/useTheme';
import { toast } from 'sonner';

interface ThemeModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
}

export const ThemeModal: React.FC<ThemeModalProps> = ({ open, onOpenChange }) => {
  const {
    themes,
    activeTheme,
    setTheme,
    previewTheme,
    saveCustomTheme,
    deleteCustomTheme,
    importTheme,
    exportTheme,
  } = useTheme();

  const [tab, setTab] = useState<'browse' | 'builder' | 'json'>('browse');
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState<'all' | 'dark' | 'light' | 'custom'>('all');

  // Custom theme builder state initialized from current active theme
  const [customName, setCustomName] = useState('My VedTyper Theme');
  const [customColors, setCustomColors] = useState<ThemeColors>(() => ({
    ...activeTheme.colors,
  }));
  const [importText, setImportText] = useState('');

  const filteredThemes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return themes.filter((t) => {
      if (filter === 'dark' && !t.isDark) return false;
      if (filter === 'light' && t.isDark) return false;
      if (filter === 'custom' && !t.isCustom) return false;
      if (q && !t.name.toLowerCase().includes(q)) return false;
      return true;
    });
  }, [themes, search, filter]);

  const handleClose = (nextOpen: boolean) => {
    if (!nextOpen) {
      previewTheme(null);
    }
    onOpenChange(nextOpen);
  };

  const handleColorChange = (key: keyof ThemeColors, value: string) => {
    const next = { ...customColors, [key]: value };
    setCustomColors(next);
    if (
      isValidHex(next.bg) &&
      isValidHex(next.main) &&
      isValidHex(next.sub) &&
      isValidHex(next.text) &&
      isValidHex(next.err)
    ) {
      previewTheme({
        id: 'preview-custom',
        name: customName || 'Preview',
        isDark: true,
        colors: next,
      });
    }
  };

  const handleSaveCustom = () => {
    const keys: (keyof ThemeColors)[] = ['bg', 'main', 'sub', 'text', 'err'];
    for (const k of keys) {
      if (!isValidHex(customColors[k])) {
        toast.error(`Invalid 6-digit hex for --${k}`);
        return;
      }
    }
    const created = saveCustomTheme(customName, customColors);
    toast.success(`Saved custom theme "${created.name}"`);
    setTab('browse');
  };

  const handleCopyExport = async () => {
    const json = exportTheme();
    try {
      await navigator.clipboard.writeText(json);
      toast.success('Active theme JSON copied to clipboard');
    } catch {
      toast.error('Clipboard permission denied');
    }
  };

  const handleDownloadExport = () => {
    const json = exportTheme();
    const blob = new Blob([json], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeTheme.id}.vedtyper-theme.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleImportJson = () => {
    try {
      const imported = importTheme(importText);
      toast.success(`Imported "${imported.name}"`);
      setImportText('');
      setTab('browse');
    } catch (err) {
      toast.error(err instanceof Error ? err.message : 'Invalid JSON');
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setImportText(reader.result);
      }
    };
    reader.readAsText(file);
  };

  const contrast = getContrastRatio(customColors.bg, customColors.text);

  return (
    <Dialog open={open} onOpenChange={handleClose}>
      <DialogContent className="max-w-2xl max-h-[85vh] flex flex-col">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <PaintBucket className="h-5 w-5" style={{ color: 'var(--main)' }} />
            Themes
          </DialogTitle>
          <DialogDescription>
            Hover any theme to preview live. Changes save automatically.
          </DialogDescription>
        </DialogHeader>

        {/* Tabs */}
        <div className="flex items-center gap-2 border-b pb-3">
          {(['browse', 'builder', 'json'] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => {
                previewTheme(null);
                setTab(t);
              }}
              className="rounded-lg px-3 py-1.5 text-xs font-medium capitalize transition-colors"
              style={{
                backgroundColor:
                  tab === t
                    ? 'color-mix(in srgb, var(--main) 18%, transparent)'
                    : 'transparent',
                color: tab === t ? 'var(--main)' : 'var(--sub)',
              }}
            >
              {t === 'browse'
                ? `Presets (${themes.length})`
                : t === 'builder'
                  ? 'Custom Builder'
                  : 'Import / Export'}
            </button>
          ))}
        </div>

        {tab === 'browse' && (
          <div className="flex flex-col gap-3 overflow-hidden">
            {/* Search & Filters */}
            <div className="flex flex-col sm:flex-row gap-2">
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[var(--sub)]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Search themes..."
                  autoFocus
                  className="w-full rounded-lg border bg-transparent py-2 pl-9 pr-3 text-sm focus:outline-none focus:ring-1"
                  style={{ borderColor: 'color-mix(in srgb, var(--sub) 30%, transparent)' }}
                />
              </div>

              <div className="flex items-center gap-1">
                {(['all', 'dark', 'light', 'custom'] as const).map((f) => (
                  <button
                    key={f}
                    type="button"
                    onClick={() => setFilter(f)}
                    className="rounded-md px-2.5 py-1.5 text-xs capitalize transition-colors"
                    style={{
                      backgroundColor:
                        filter === f ? 'var(--bg-alt)' : 'transparent',
                      color: filter === f ? 'var(--main)' : 'var(--sub)',
                    }}
                  >
                    {f}
                  </button>
                ))}
              </div>
            </div>

            {/* Theme Grid */}
            <div
              className="grid grid-cols-1 sm:grid-cols-2 gap-2 overflow-y-auto pr-1 max-h-[48vh]"
              onMouseLeave={() => previewTheme(null)}
            >
              {filteredThemes.map((theme) => (
                <ThemeCard
                  key={theme.id}
                  theme={theme}
                  isActive={theme.id === activeTheme.id}
                  onSelect={() => {
                    setTheme(theme.id);
                    handleClose(false);
                  }}
                  onPreview={() => previewTheme(theme)}
                  onDelete={
                    theme.isCustom ? () => deleteCustomTheme(theme.id) : undefined
                  }
                />
              ))}
              {filteredThemes.length === 0 && (
                <p className="col-span-2 py-8 text-center text-sm text-[var(--sub)]">
                  No themes matched "{search}".
                </p>
              )}
            </div>
          </div>
        )}

        {tab === 'builder' && (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-end">
              <div className="flex-1 w-full">
                <label className="block text-xs text-[var(--sub)] mb-1">
                  Theme Name
                </label>
                <input
                  type="text"
                  value={customName}
                  onChange={(e) => setCustomName(e.target.value)}
                  className="w-full rounded-lg border bg-transparent px-3 py-2 text-sm focus:outline-none"
                  style={{ borderColor: 'color-mix(in srgb, var(--sub) 30%, transparent)' }}
                />
              </div>
              <div className="text-xs text-[var(--sub)] pb-2">
                Text contrast:{' '}
                <span
                  className="font-semibold"
                  style={{ color: contrast >= 4.5 ? 'var(--main)' : 'var(--err)' }}
                >
                  {contrast}:1 {contrast >= 4.5 ? '(AA Pass)' : '(Low)'}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {(
                [
                  { key: 'bg', label: 'Background (--bg)' },
                  { key: 'main', label: 'Accent / Caret (--main)' },
                  { key: 'sub', label: 'Sub / Unread (--sub)' },
                  { key: 'text', label: 'Typed Text (--text)' },
                  { key: 'err', label: 'Error (--err)' },
                ] as { key: keyof ThemeColors; label: string }[]
              ).map(({ key, label }) => (
                <div
                  key={key}
                  className="flex items-center justify-between gap-3 rounded-lg border p-2.5"
                  style={{
                    backgroundColor: 'var(--bg-alt)',
                    borderColor: 'color-mix(in srgb, var(--sub) 22%, transparent)',
                  }}
                >
                  <label className="text-xs font-medium">{label}</label>
                  <div className="flex items-center gap-2">
                    <input
                      type="color"
                      value={isValidHex(customColors[key]) ? customColors[key] : '#000000'}
                      onChange={(e) => handleColorChange(key, e.target.value)}
                      className="h-7 w-9 cursor-pointer rounded border-0 bg-transparent p-0"
                    />
                    <input
                      type="text"
                      value={customColors[key]}
                      onChange={(e) => handleColorChange(key, e.target.value)}
                      maxLength={7}
                      className="w-20 rounded border bg-transparent px-2 py-1 font-mono text-xs"
                      style={{
                        borderColor: 'color-mix(in srgb, var(--sub) 28%, transparent)',
                      }}
                    />
                  </div>
                </div>
              ))}
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => {
                  setCustomColors({ ...activeTheme.colors });
                  previewTheme(null);
                }}
                className="rounded-lg px-3 py-2 text-xs text-[var(--sub)] hover:text-[var(--text)]"
              >
                Reset to Active
              </button>
              <button
                type="button"
                onClick={handleSaveCustom}
                className="rounded-lg px-4 py-2 text-xs font-semibold"
                style={{
                  backgroundColor: 'var(--main)',
                  color: 'hsl(var(--primary-foreground))',
                }}
              >
                Save Custom Theme
              </button>
            </div>
          </div>
        )}

        {tab === 'json' && (
          <div className="space-y-4 overflow-y-auto pr-1">
            <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border p-3"
              style={{
                backgroundColor: 'var(--bg-alt)',
                borderColor: 'color-mix(in srgb, var(--sub) 22%, transparent)',
              }}
            >
              <div>
                <p className="text-sm font-medium">Export "{activeTheme.name}"</p>
                <p className="text-xs text-[var(--sub)]">
                  Share or back up the active theme as JSON.
                </p>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleCopyExport}
                  className="rounded-lg border px-3 py-1.5 text-xs font-medium hover:opacity-90"
                  style={{
                    borderColor: 'color-mix(in srgb, var(--sub) 30%, transparent)',
                  }}
                >
                  Copy JSON
                </button>
                <button
                  type="button"
                  onClick={handleDownloadExport}
                  className="inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-medium"
                  style={{
                    backgroundColor: 'var(--main)',
                    color: 'hsl(var(--primary-foreground))',
                  }}
                >
                  <Download className="h-3.5 w-3.5" />
                  Download
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <label className="text-xs font-medium text-[var(--sub)]">
                  Import Theme JSON
                </label>
                <label className="inline-flex items-center gap-1.5 cursor-pointer text-xs hover:underline" style={{ color: 'var(--main)' }}>
                  <Upload className="h-3.5 w-3.5" />
                  Load .json file
                  <input
                    type="file"
                    accept="application/json,.json"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                </label>
              </div>
              <textarea
                value={importText}
                onChange={(e) => setImportText(e.target.value)}
                rows={6}
                placeholder='{"name":"My Theme","colors":{"bg":"#0b0e17","main":"#a78bfa","sub":"#64748b","text":"#e2e8f0","err":"#ef4444"}}'
                className="w-full rounded-lg border bg-transparent p-3 font-mono text-xs focus:outline-none"
                style={{ borderColor: 'color-mix(in srgb, var(--sub) 30%, transparent)' }}
              />
              <div className="flex justify-end">
                <button
                  type="button"
                  disabled={!importText.trim()}
                  onClick={handleImportJson}
                  className="rounded-lg px-4 py-2 text-xs font-semibold disabled:opacity-40"
                  style={{
                    backgroundColor: 'var(--main)',
                    color: 'hsl(var(--primary-foreground))',
                  }}
                >
                  Import & Apply
                </button>
              </div>
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
};

const ThemeCard: React.FC<{
  theme: ThemeDefinition;
  isActive: boolean;
  onSelect: () => void;
  onPreview: () => void;
  onDelete?: () => void;
}> = ({ theme, isActive, onSelect, onPreview, onDelete }) => (
  <div
    onMouseEnter={onPreview}
    onFocus={onPreview}
    className="group flex items-center justify-between rounded-lg border px-3 py-2.5 transition-all cursor-pointer"
    style={{
      backgroundColor: theme.colors.bg,
      borderColor: isActive ? theme.colors.main : 'rgba(128,128,128,0.22)',
      color: theme.colors.text,
    }}
    onClick={onSelect}
    role="button"
    tabIndex={0}
    onKeyDown={(e) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onSelect();
      }
    }}
  >
    <div className="flex items-center gap-2 min-w-0">
      {isActive && <Check className="h-3.5 w-3.5 shrink-0" style={{ color: theme.colors.main }} />}
      <span className="truncate text-xs font-medium">{theme.name}</span>
    </div>

    <div className="flex items-center gap-1.5 shrink-0">
      {[theme.colors.main, theme.colors.sub, theme.colors.text, theme.colors.err].map(
        (swatch, i) => (
          <span
            key={i}
            className="h-3.5 w-3.5 rounded-full border border-black/15"
            style={{ backgroundColor: swatch }}
          />
        )
      )}
      {onDelete && (
        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onDelete();
          }}
          className="ml-1 rounded p-1 opacity-60 hover:opacity-100"
          title="Delete custom theme"
          aria-label={`Delete ${theme.name}`}
        >
          <Trash2 className="h-3.5 w-3.5" style={{ color: theme.colors.err }} />
        </button>
      )}
    </div>
  </div>
);
