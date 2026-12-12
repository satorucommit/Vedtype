# VedTyper

**VedTyper** is a minimalist, keyboard-first typing practice web application built to improve typing speed, accuracy, and keystroke rhythm. Designed with a distraction-free 3-line viewport, instant CSS-variable theming, and real-time telemetry, VedTyper adapts to your weakest keys while staying fast and completely client-side.

## Live Demo

Experience VedTyper: [vedtype.vercel.app](https://vedtype.vercel.app)

## Features

### Signature VedTyper Coaching
- **Flow Cadence & Rhythm Stability**: Measures real-time inter-keystroke timing (in milliseconds) and displays a live `flow` / `deep flow` streak indicator when you sustain accurate, steady cadence.
- **Persistent QWERTY Key Heatmap**: Tracks per-letter (`A–Z`) latency (`ms`) and accuracy across tests in `localStorage`, coloring a visual keyboard heatmap inside **Stats & Key Heatmap**.
- **Adaptive Weak-Key Coach**: One-click **Drill Weak Keys** / **`weak-key coach`** mode generates a tailored word stream weighted toward your slowest and most-missed keys.

### Test Modes & Options
- **5 Test Modes**: `time` (`15`, `30`, `60`, `120`s), `words` (`10`, `25`, `50`, `100`), `quote` (`all`, `short`, `medium`, `long`), `zen` (free typing, finish via `Shift+Enter`), and `custom` (paste any prose or code).
- **Word Lists**: `English 200`, `Adaptive Weak Keys`, `VedTyper Prose` (`Easy`, `Med`, `Hard`), `JavaScript / TS`, and `Python`.
- **Modifiers & Behavior**: Punctuation & numbers toggles, difficulty levels (`normal`, `expert`, `master`), `stopOnError` (`off`, `word`, `letter`), `blindMode`, and `freedomMode`.

### Keyboard-First Experience & Customization
- **Keyboard Shortcuts**:
  - `Tab` + `Enter` — Quick restart
  - `Esc` or `Ctrl+K` / `Cmd+K` — Command Palette
  - `Shift+Enter` — Finish Zen mode session
- **Focus Mode**: Header, mode bar, and footer fade smoothly out of view while typing and return on mouse movement or test completion.
- **Smooth Caret & Typography**: 5 caret styles (`line`, `block`, `underline`, `outline`, `off`), hardware-accelerated smooth caret glide, 5 monospace fonts (`Roboto Mono`, `JetBrains Mono`, `Fira Code`, `Source Code Pro`, `IBM Plex Mono`), 4 font sizes, 3 layout widths, and `prefers-reduced-motion` support.
- **Offline Keystroke Sounds**: Zero-asset Web Audio synthesizer (`off`, `mechanical`, `soft`, `typewriter`) and optional live desktop QWERTY keymap.

### Theme System
- Instant zero-reload theming via 5 core CSS variables (`--bg`, `--main`, `--sub`, `--text`, `--err`).
- **22 Preset Themes** including `VedTyper Dark`, `VedTyper Light`, `Dracula`, `Nord`, `Solarized Dark/Light`, `Gruvbox Dark`, `Tokyo Night`, `Catppuccin Mocha`, `Monokai`, `Matrix`, `Ocean`, `Sunset`, `Mint`, `Rosé Pine`, `Lavender`, `Forest`, `High Contrast`, `Retro Terminal`, `Monochrome`, `Cyberpunk`, and `Warm Paper`.
- Searchable theme picker with **live hover preview**, **Custom Theme Builder** (color pickers, hex inputs, and WCAG contrast ratio readout), JSON export/import, and automatic `prefers-color-scheme` detection on first visit.

### Analytics & Local Progress
- **Results View**: Net WPM, Raw WPM, Accuracy %, Consistency %, interactive **Recharts** per-second WPM/Raw/Errors graph, character breakdown (`correct / incorrect / extra / missed`), and **Repeat Text**.
- **Local Stats**: Personal bests per mode, daily streak counter, XP/leveling, and recent test history stored in `localStorage`.

## Tech Stack

- **Framework**: [React 18](https://react.dev/), [TypeScript](https://www.typescriptlang.org/), [Vite](https://vitejs.dev/)
- **Styling & UI**: [Tailwind CSS](https://tailwindcss.com/), [Radix UI / shadcn/ui](https://ui.shadcn.com/), [Lucide Icons](https://lucide.dev/), [Sonner](https://sonner.emilkowal.ski/)
- **Command Palette & Charts**: [`cmdk`](https://cmdk.paco.me/), [Recharts](https://recharts.org/)

## Project Structure

```text
src/
├── engine/
│   ├── keyTelemetry.ts      # Per-key latency, rhythm stability & heatmap metrics
│   ├── soundEngine.ts       # Web Audio API typing sound synthesizer
│   ├── typingEngine.ts      # Pure WPM, Raw WPM, accuracy & consistency math
│   ├── useTypingEngine.ts   # Word-based typing hook & per-second sampler
│   └── wordLists.ts         # Word pools, quotes, prose & adaptive weak-key generator
├── themes/
│   ├── presets.ts           # 22 preset themes
│   ├── themeManager.ts      # CSS variable engine, contrast & JSON import/export
│   └── useTheme.tsx         # ThemeProvider & hover preview hook
├── settings/
│   ├── types.ts             # Settings types, fonts, sizes & layout constants
│   └── useSettings.tsx      # SettingsProvider & CSS property sync
├── results/
│   ├── historyStorage.ts    # Personal bests, streaks, XP & history storage
│   └── ResultsView.tsx      # Results screen, Recharts graph & coach summary
├── components/
│   ├── Header.tsx           # VedTyper keycap-V logo & navigation
│   ├── ModeBar.tsx          # Modes, modifiers & weak-key coach pill
│   ├── TypingViewport.tsx   # Fixed 3-line viewport, smooth caret & telemetry
│   ├── Keymap.tsx           # Live visual QWERTY keymap
│   ├── ThemeModal.tsx       # Theme search, hover preview, builder & JSON I/O
│   ├── SettingsModal.tsx    # Typography, caret, behavior & sound settings
│   ├── CommandPalette.tsx   # Esc / Ctrl+K keyboard command palette
│   ├── StatsModal.tsx       # History, PBs & QWERTY latency heatmap
│   ├── CustomTextModal.tsx  # Custom text editor
│   └── Footer.tsx           # Shortcut hints & active theme indicator
└── pages/
    ├── Index.tsx            # Main typing workspace
    └── NotFound.tsx         # 404 fallback page
```

## Getting Started

1. **Clone the repository:**
   ```bash
   git clone https://github.com/Vedu2486/Vedtype.git
   cd Vedtype
   ```

2. **Install dependencies:**
   ```bash
   npm install
   # or: bun install
   ```

3. **Start the development server:**
   ```bash
   npm run dev
   # or: bun run dev
   ```
   The dev server runs on `http://localhost:8080` (configured in [vite.config.ts](vite.config.ts)).

4. **Build & Lint:**
   ```bash
   npm run build
   npm run lint
   ```

## License

This project is licensed under the [MIT License](LICENSE).
