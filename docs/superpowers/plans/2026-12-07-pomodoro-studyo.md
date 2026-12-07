# Pomodoro Stüdyo Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build "Pomodoro Stüdyo" in `/Users/yusuf/Desktop/skils/pomodoro-studyo` — a dark tactile studio focus web app combining a drift-free Pomodoro timer, daily task tracker, and Web Audio API ambient sound mixer with Zen Mode.

**Architecture:** React 19 + TypeScript + Vite + Tailwind CSS application with a clean separation between a pure Web Audio API synthesis engine (`AmbientAudioEngine`), three focused domain hooks (`usePomodoroTimer`, `useTasks`, `useAmbientMixer`), defensive `localStorage` persistence (`pomodoro-studyo:v1`), and five accessible UI components composed into a 12-column asymmetric desktop console (single-column stacked on mobile) with Zen Mode collapse.

**Tech Stack:** React 19, TypeScript, Vite, Tailwind CSS v4 (`@tailwindcss/vite`), `lucide-react`, Web Audio API, Vitest + React Testing Library + jsdom, Playwright (`/webapp-testing`).

**Spec:** [2026-12-07-pomodoro-studyo-design.md](file:///Users/yusuf/Desktop/skils/pomodoro-studyo/docs/superpowers/specs/2026-12-07-pomodoro-studyo-design.md)

## Global Constraints

- All project files live inside `/Users/yusuf/Desktop/skils/pomodoro-studyo/`.
- All UI copy is Turkish (`tr-TR`); zero emojis used as UI icons (use `lucide-react` SVG icons exclusively).
- Semantic CSS color tokens only (`--color-bg: #111113`, `--color-surface: #18181B`, `--color-surface-elevated: #202024`, `--color-border: #27272A`, `--color-border-strong: #3F3F46`, `--color-text: #F4F4F5`, `--color-text-muted: #A1A1AA`, `--color-focus: #E05A3F`, `--color-focus-solid: #C9452B` with `#FFFFFF` text, `--color-break: #34D399` with `#091914` text, `--color-long-break: #38BDF8` with `#081822` text, `--color-danger: #EF4444`).
- Typography: `JetBrains Mono` (`tabular-nums`) for timers, counters, percentages, shortcut pills, and technical labels; `IBM Plex Sans` for UI controls and task titles.
- Accessibility: WCAG AA ≥4.5:1 contrast, visible `focus-visible` ring on every interactive control, `aria-label` on icon-only buttons and sliders, minimum `44×44px` touch targets on mobile, `@media (prefers-reduced-motion: reduce)` respected.
- Drift-free timer via `Date.now()` timestamp delta (`200ms` tick); page reload starts a clean paused Focus session while preserving settings, tasks, dailyStats, and mixer state in `localStorage` (`pomodoro-studyo:v1`).
- Web Audio API only (zero external audio files); `AudioContext` created/resumed on first user gesture (mixer interaction or Start Timer); completion chime routed to an independent `chimeGain` branch unaffected by ambient `masterMute`/`masterVolume`; 80ms `linearRampToValueAtTime` on ambient volume changes.
- Responsive layouts verified at `1440×900`, `1024×768`, and `375×812` via Playwright (`/webapp-testing`) with zero horizontal overflow (`scrollWidth <= clientWidth`) and zero console/page errors.

## Review Focus

1. **Corrupted or partial `localStorage` JSON (`pomodoro-studyo:v1`)** -> `loadStudioState()` catches parse errors and fills missing/invalid fields with safe defaults without crashing. *(Pinned in Task 1)*
2. **Midnight local date rollover (`dailyStats.date !== today`)** -> Daily session/minute counters reset to `0` for the new local date (`YYYY-MM-DD`) while tasks, settings, and mixer levels remain intact. *(Pinned in Task 1)*
3. **Single-key shortcuts (`Space`, `R`, `M`, `Z`) while typing in inputs or with Settings modal open** -> Ignored inside `<input>`/`<textarea>`/`<select>`/`contentEditable` and while Settings modal is open; `Esc` closes Settings modal first, or exits Zen Mode if modal is closed. *(Pinned in Task 5)*
4. **Completing or deleting the currently active task** -> Clears `activeTaskId` immediately so the timer never displays a deleted task or increments a completed task on session end. *(Pinned in Task 3)*
5. **Suspended or unavailable `AudioContext` (autoplay policy / headless browser)** -> `AmbientAudioEngine` fails gracefully without throwing, resumes on user gesture (`Başlat` or mixer action), and plays the independent completion chime even when ambient mixer is muted. *(Pinned in Task 2)*

---

## File Map

- `pomodoro-studyo/index.html` — Turkish `<html lang="tr">`, page title, Google Fonts (`JetBrains Mono`, `IBM Plex Sans`).
- `pomodoro-studyo/src/index.css` — Tailwind CSS v4 import, Gece Stüdyosu CSS variables, typography utilities, custom tactile range slider styles, `prefers-reduced-motion` rules.
- `pomodoro-studyo/src/types/studio.ts` — Core domain types, constants, default values, presets, validation bounds.
- `pomodoro-studyo/src/utils/storage.ts` — Local date key helper, defensive `localStorage` load/save, daily stats normalization, clamp helper.
- `pomodoro-studyo/src/audio/ambientEngine.ts` — Pure Web Audio API synthesis engine (`rain`, `cafe`, `whiteNoise`, independent completion chime, smooth gain ramping, cleanup).
- `pomodoro-studyo/src/hooks/usePomodoroTimer.ts` — Drift-free Pomodoro phase state machine and `document.title` sync.
- `pomodoro-studyo/src/hooks/useTasks.ts` — Daily task list state, active task binding, Pomodoro counting.
- `pomodoro-studyo/src/hooks/useAmbientMixer.ts` — React hook wrapping `AmbientAudioEngine` and mixer presets/channels.
- `pomodoro-studyo/src/components/StudioHeader.tsx` — Brand mark + live status LED, daily summary pill, Settings & Zen Mode buttons.
- `pomodoro-studyo/src/components/TimerStage.tsx` — Mode tabs, analog-marked SVG progress ring, mono timer readout, active task chip, transport buttons, shortcut hints.
- `pomodoro-studyo/src/components/AmbientMixer.tsx` — Master mute/volume, 3 scene presets, 3 tactile channel sliders with LED indicators.
- `pomodoro-studyo/src/components/TaskList.tsx` — Task creation form with estimate stepper, task rows, active focus selection, completed cleanup, empty state.
- `pomodoro-studyo/src/components/SettingsModal.tsx` — Accessible settings dialog for durations, long break interval, auto-start, and completion chime.
- `pomodoro-studyo/src/App.tsx` — Top-level studio layout (12-col desktop / stacked mobile), Zen Mode, keyboard shortcuts, persistence wiring.

---

### Task 1: Project Scaffolding, Design Tokens, Types & Storage Utilities

**Files:**
- Create: `pomodoro-studyo/package.json`
- Create: `pomodoro-studyo/vite.config.ts`
- Create: `pomodoro-studyo/tsconfig.json`
- Create: `pomodoro-studyo/index.html`
- Create: `pomodoro-studyo/src/index.css`
- Create: `pomodoro-studyo/src/types/studio.ts`
- Create: `pomodoro-studyo/src/utils/storage.ts`
- Create: `pomodoro-studyo/src/test/setup.ts`
- Test: `pomodoro-studyo/src/utils/storage.test.ts`

**Interfaces:**
- Produces in `src/types/studio.ts`:
  - `TimerPhase = 'focus' | 'shortBreak' | 'longBreak'`
  - `ChannelId = 'rain' | 'cafe' | 'whiteNoise'`
  - `PresetId = 'rainyNight' | 'cafeCorner' | 'deepFocus'`
  - `TimerSettings = { focusMinutes: number; shortBreakMinutes: number; longBreakMinutes: number; longBreakInterval: number; autoStartNext: boolean; soundEnabled: boolean }`
  - `TaskItem = { id: string; title: string; estimatedPomodoros: number; completedPomodoros: number; completed: boolean; createdAt: number }`
  - `DailyStats = { date: string; completedSessions: number; focusedMinutes: number }`
  - `ChannelState = { volume: number; enabled: boolean }`
  - `MixerState = { masterVolume: number; muted: boolean; channels: Record<ChannelId, ChannelState>; activePreset: PresetId | null }`
  - `PersistedStudioState = { settings: TimerSettings; tasks: TaskItem[]; activeTaskId: string | null; dailyStats: DailyStats; mixer: MixerState }`
  - `STORAGE_KEY = 'pomodoro-studyo:v1'`, `DEFAULT_SETTINGS`, `MIXER_PRESETS`, `DEFAULT_MIXER_STATE`, `LIMITS`
- Produces in `src/utils/storage.ts`:
  - `getLocalDateKey(date?: Date): string`
  - `clampNumber(value: number, min: number, max: number): number`
  - `normalizeDailyStats(stats: Partial<DailyStats> | undefined, todayKey?: string): DailyStats`
  - `loadStudioState(todayKey?: string): PersistedStudioState`
  - `saveStudioState(state: PersistedStudioState): void`

- [ ] **Step 1: Initialize Vite + React + TypeScript + Tailwind CSS v4 + Vitest workspace in `pomodoro-studyo/`**

Scaffold `pomodoro-studyo` with dependencies `react`, `react-dom`, `lucide-react` and devDependencies `vite`, `@vitejs/plugin-react`, `tailwindcss`, `@tailwindcss/vite`, `typescript`, `@types/react`, `@types/react-dom`, `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`. Configure `vite.config.ts` with `@vitejs/plugin-react`, `@tailwindcss/vite`, and Vitest `jsdom` environment using `src/test/setup.ts`. Add `index.html` (`lang="tr"`, Google Fonts `JetBrains Mono` & `IBM Plex Sans`) and `src/index.css` with all Gece Stüdyosu CSS variables, custom range slider styles, and `prefers-reduced-motion` rules.

- [ ] **Step 2: Write the failing tests in `pomodoro-studyo/src/utils/storage.test.ts`**

```ts
import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../types/studio';
import { getLocalDateKey, loadStudioState, normalizeDailyStats, saveStudioState } from './storage';

describe('storage utilities', () => {
  beforeEach(() => {
    window.localStorage.clear();
  });

  it('returns safe defaults when storage is empty', () => {
    const state = loadStudioState('2026-12-07');
    expect(state.settings).toMatchObject({
      focusMinutes: 25,
      shortBreakMinutes: 5,
      longBreakMinutes: 15,
      longBreakInterval: 4,
      autoStartNext: false,
      soundEnabled: true,
    });
    expect(state.tasks).toEqual([]);
    expect(state.activeTaskId).toBeNull();
    expect(state.dailyStats).toEqual({
      date: '2026-12-07',
      completedSessions: 0,
      focusedMinutes: 0,
    });
  });

  it('recovers gracefully from corrupted or partial JSON in localStorage (Review Focus #1)', () => {
    window.localStorage.setItem(STORAGE_KEY, '{broken-json');
    expect(() => loadStudioState('2026-12-07')).not.toThrow();
    expect(loadStudioState('2026-12-07').settings.focusMinutes).toBe(25);

    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ settings: { focusMinutes: 999 }, tasks: 'not-an-array' }),
    );
    const repaired = loadStudioState('2026-12-07');
    expect(repaired.settings.focusMinutes).toBe(90);
    expect(repaired.tasks).toEqual([]);
  });

  it('resets dailyStats on local date rollover while keeping tasks and settings (Review Focus #2)', () => {
    const yesterday = loadStudioState('2026-12-06');
    yesterday.settings.focusMinutes = 40;
    yesterday.dailyStats = { date: '2026-12-06', completedSessions: 3, focusedMinutes: 120 };
    yesterday.tasks = [
      { id: 't1', title: 'Test yaz', estimatedPomodoros: 2, completedPomodoros: 1, completed: false, createdAt: 1 },
    ];
    yesterday.activeTaskId = 't1';
    saveStudioState(yesterday);

    const today = loadStudioState('2026-12-07');
    expect(today.dailyStats).toEqual({ date: '2026-12-07', completedSessions: 0, focusedMinutes: 0 });
    expect(today.settings.focusMinutes).toBe(40);
    expect(today.tasks).toHaveLength(1);
    expect(today.activeTaskId).toBe('t1');
  });

  it('formats local date keys as YYYY-MM-DD and normalizes negative stats', () => {
    expect(getLocalDateKey(new Date(2026, 11, 7))).toBe('2026-12-07');
    expect(normalizeDailyStats({ date: '2026-12-07', completedSessions: -2, focusedMinutes: -5 }, '2026-12-07')).toEqual({
      date: '2026-12-07',
      completedSessions: 0,
      focusedMinutes: 0,
    });
  });
});
```

- [ ] **Step 3: Run test to verify it fails**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/utils/storage.test.ts`  
Expected: FAIL (missing `src/types/studio.ts` and `src/utils/storage.ts`).

- [ ] **Step 4: Implement `src/types/studio.ts` and `src/utils/storage.ts`**

Define all types, `STORAGE_KEY`, `LIMITS` (`focusMinutes: 1..90`, `shortBreakMinutes: 1..30`, `longBreakMinutes: 5..60`, `longBreakInterval: 2..8`, `estimatedPomodoros: 1..12`), `MIXER_PRESETS` (`rainyNight`: rain 70 / cafe 0 / whiteNoise 15; `cafeCorner`: rain 20 / cafe 65 / whiteNoise 0; `deepFocus`: rain 35 / cafe 0 / whiteNoise 40), and defensive sanitization in `loadStudioState()` / `saveStudioState()`. Ensure `activeTaskId` is cleared if it does not match an uncompleted existing task in `tasks`.

- [ ] **Step 5: Run tests to verify they pass**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/utils/storage.test.ts`  
Expected: PASS (4/4 tests passing).

---

### Task 2: Web Audio API Ambient Synthesis Engine (`AmbientAudioEngine`)

**Files:**
- Create: `pomodoro-studyo/src/audio/ambientEngine.ts`
- Test: `pomodoro-studyo/src/audio/ambientEngine.test.ts`

**Interfaces:**
- Consumes: `ChannelId`, `MixerState` from `src/types/studio.ts`
- Produces in `src/audio/ambientEngine.ts`:
  - `class AmbientAudioEngine`:
    - `constructor(createContext?: () => AudioContext | null)`
    - `unlock(): Promise<boolean>`
    - `applyMixerState(mixer: MixerState, shouldPlay: boolean): void`
    - `playCompletionChime(): void`
    - `isReady(): boolean`
    - `dispose(): void`

- [ ] **Step 1: Write the failing tests in `pomodoro-studyo/src/audio/ambientEngine.test.ts`**

```ts
import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_MIXER_STATE } from '../types/studio';
import { AmbientAudioEngine } from './ambientEngine';

function createMockAudioContext() {
  const linearRampToValueAtTime = vi.fn();
  const setValueAtTime = vi.fn();
  const exponentialRampToValueAtTime = vi.fn();
  const makeGain = () => ({
    gain: { value: 0, setValueAtTime, linearRampToValueAtTime, exponentialRampToValueAtTime },
    connect: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeFilter = () => ({
    type: 'lowpass',
    frequency: { value: 1000, setValueAtTime },
    Q: { value: 1 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeOsc = () => ({
    type: 'sine',
    frequency: { value: 440, setValueAtTime },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeBufferSource = () => ({
    buffer: null,
    loop: false,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  });

  return {
    state: 'suspended' as AudioContextState,
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn(async function (this: { state: AudioContextState }) {
      this.state = 'running';
    }),
    close: vi.fn(async () => undefined),
    createGain: vi.fn(makeGain),
    createBiquadFilter: vi.fn(makeFilter),
    createOscillator: vi.fn(makeOsc),
    createBufferSource: vi.fn(makeBufferSource),
    createBuffer: vi.fn((channels: number, length: number) => ({
      numberOfChannels: channels,
      length,
      getChannelData: () => new Float32Array(length),
    })),
    _spies: { linearRampToValueAtTime, setValueAtTime },
  };
}

describe('AmbientAudioEngine', () => {
  it('lazily initializes AudioContext only on unlock() and ramps gains smoothly', async () => {
    const mockCtx = createMockAudioContext();
    const factory = vi.fn(() => mockCtx as unknown as AudioContext);
    const engine = new AmbientAudioEngine(factory);

    expect(factory).not.toHaveBeenCalled();
    expect(engine.isReady()).toBe(false);

    const unlocked = await engine.unlock();
    expect(unlocked).toBe(true);
    expect(factory).toHaveBeenCalledTimes(1);
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);

    engine.applyMixerState(
      { ...DEFAULT_MIXER_STATE, masterVolume: 80, muted: false },
      true,
    );
    expect(mockCtx._spies.linearRampToValueAtTime).toHaveBeenCalled();
    engine.dispose();
    expect(mockCtx.close).toHaveBeenCalledTimes(1);
  });

  it('plays completion chime on an independent branch even when ambient mixer is muted (Review Focus #5)', async () => {
    const mockCtx = createMockAudioContext();
    const engine = new AmbientAudioEngine(() => mockCtx as unknown as AudioContext);
    await engine.unlock();

    engine.applyMixerState({ ...DEFAULT_MIXER_STATE, muted: true }, true);
    const oscCallsBefore = mockCtx.createOscillator.mock.calls.length;
    engine.playCompletionChime();
    expect(mockCtx.createOscillator.mock.calls.length).toBeGreaterThanOrEqual(oscCallsBefore + 2);
    engine.dispose();
  });

  it('handles missing or throwing AudioContext gracefully without crashing (Review Focus #5)', async () => {
    const engine = new AmbientAudioEngine(() => null);
    await expect(engine.unlock()).resolves.toBe(false);
    expect(() => engine.applyMixerState(DEFAULT_MIXER_STATE, true)).not.toThrow();
    expect(() => engine.playCompletionChime()).not.toThrow();
    expect(() => engine.dispose()).not.toThrow();
  });
});
```

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/audio/ambientEngine.test.ts`  
Expected: FAIL (missing `src/audio/ambientEngine.ts`).

- [ ] **Step 3: Implement `pomodoro-studyo/src/audio/ambientEngine.ts`**

Implement `AmbientAudioEngine`:
- Default context factory checks `window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext` safely.
- On `unlock()`, lazily creates the graph:
  - `masterGain` -> `ctx.destination`
  - `rain`: 4s looping pink-noise buffer -> bandpass + lowpass filters + subtle LFO modulation -> `rainGain` -> `masterGain`
  - `cafe`: 4s looping warm brown-noise bed + mid-band (`~650Hz`) slowly LFO-modulated murmur filter -> `cafeGain` -> `masterGain`
  - `whiteNoise`: 4s looping white-noise buffer -> gentle `7500Hz` lowpass filter -> `whiteGain` -> `masterGain`
  - `chimeGain` (independent gain node, `0.24`) -> `ctx.destination` (NOT routed through `masterGain`)
- `applyMixerState(mixer, shouldPlay)` uses `cancelScheduledValues` (if present) + `setValueAtTime` + `linearRampToValueAtTime(target, now + 0.08)` for `masterGain` and each channel gain (`0` when `!shouldPlay` or muted/disabled).
- `playCompletionChime()` synthesizes a warm two-note harmonic studio bell (e.g., `523.25Hz` C5 followed `160ms` later by `659.25Hz` E5 with smooth exponential decay) into `chimeGain`.
- `dispose()` stops all sources/oscillators, disconnects nodes, and closes `AudioContext`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/audio/ambientEngine.test.ts`  
Expected: PASS (3/3 tests passing).

---

### Task 3: Domain Hooks (`usePomodoroTimer`, `useTasks`, `useAmbientMixer`)

**Files:**
- Create: `pomodoro-studyo/src/hooks/usePomodoroTimer.ts`
- Create: `pomodoro-studyo/src/hooks/useTasks.ts`
- Create: `pomodoro-studyo/src/hooks/useAmbientMixer.ts`
- Test: `pomodoro-studyo/src/hooks/usePomodoroTimer.test.ts`
- Test: `pomodoro-studyo/src/hooks/useTasks.test.ts`

**Interfaces:**
- Consumes: types & constants from `src/types/studio.ts`, `AmbientAudioEngine` from `src/audio/ambientEngine.ts`, `clampNumber` from `src/utils/storage.ts`
- Produces in `src/hooks/usePomodoroTimer.ts`:
  - `usePomodoroTimer(options: { settings: TimerSettings; onPhaseComplete: (completedPhase: TimerPhase) => void; onStartGesture?: () => void })`
  - Returns: `{ phase: TimerPhase; isRunning: boolean; remainingMs: number; totalMs: number; progress: number; cycleFocusCount: number; start: () => void; pause: () => void; toggle: () => void; reset: () => void; skip: () => void; selectPhase: (phase: TimerPhase) => void }`
- Produces in `src/hooks/useTasks.ts`:
  - `useTasks(initialTasks: TaskItem[], initialActiveTaskId: string | null)`
  - Returns: `{ tasks: TaskItem[]; activeTaskId: string | null; activeTask: TaskItem | null; completedCount: number; addTask: (title: string, estimatedPomodoros: number) => void; toggleTask: (id: string) => void; deleteTask: (id: string) => void; setActiveTask: (id: string | null) => void; adjustEstimate: (id: string, delta: number) => void; incrementActiveTaskPomodoro: () => void; clearCompleted: () => void }`
- Produces in `src/hooks/useAmbientMixer.ts`:
  - `useAmbientMixer(initialMixer: MixerState)`
  - Returns: `{ mixer: MixerState; isAudioActive: boolean; setMasterVolume: (volume: number) => void; toggleMasterMute: () => void; setChannelVolume: (channel: ChannelId, volume: number) => void; toggleChannel: (channel: ChannelId) => void; applyPreset: (presetId: PresetId) => void; unlockAudio: () => void; playChime: () => void }`

- [ ] **Step 1: Write the failing tests in `src/hooks/usePomodoroTimer.test.ts` and `src/hooks/useTasks.test.ts`**

`usePomodoroTimer.test.ts` asserts:
- Starts paused on `focus` with `settings.focusMinutes * 60_000` ms.
- Computes remaining time from `Date.now()` delta (advancing system time by `60_000` ms updates `remainingMs` accurately even if intervals were throttled).
- Calls `onStartGesture` on `start()`.
- Natural completion of `focus` invokes `onPhaseComplete('focus')`, increments `cycleFocusCount`, and transitions to `shortBreak` (or `longBreak` when `cycleFocusCount % longBreakInterval === 0`).
- `skip()` advances to next phase without calling `onPhaseComplete`.
- Changing `settings.focusMinutes` while paused at full duration updates `remainingMs` immediately; while running, leaves active countdown undisturbed.
- Updates `document.title` with `MM:SS · Odak — Pomodoro Stüdyo` while running and resets to `Pomodoro Stüdyo` when paused.

`useTasks.test.ts` asserts:
- Adds trimmed task with clamped `estimatedPomodoros` (`1..12`), rejects blank titles.
- Auto-selects or explicitly selects `activeTaskId`; `incrementActiveTaskPomodoro()` increments only the active task's `completedPomodoros`.
- **Review Focus #4:** Completing (`toggleTask`) or deleting (`deleteTask`) the currently active task clears `activeTaskId` to `null`.
- `clearCompleted()` removes completed tasks while preserving uncompleted tasks.

- [ ] **Step 2: Run tests to verify they fail**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/hooks/usePomodoroTimer.test.ts src/hooks/useTasks.test.ts`  
Expected: FAIL (missing hook modules).

- [ ] **Step 3: Implement `usePomodoroTimer.ts`, `useTasks.ts`, and `useAmbientMixer.ts`**

- `usePomodoroTimer.ts`: Track `endTimestampRef` while running; `setInterval(..., 200)` computes `Math.max(0, endTimestampRef.current - Date.now())`; handle natural completion cleanly without double-firing; respect `settings.autoStartNext`; sync `document.title`.
- `useTasks.ts`: Pure immutable updates; `toggleTask` clears `activeTaskId` if the toggled task becomes `completed: true`; `deleteTask` clears `activeTaskId` if matching; `adjustEstimate` clamps to `1..12`.
- `useAmbientMixer.ts`: Owns a single `AmbientAudioEngine` ref (disposed on unmount); starts with `isAudioActive = false` on reload (respecting autoplay policy); any mixer control interaction (`setChannelVolume`, `toggleChannel`, `applyPreset`, `toggleMasterMute` when unmuting, or `setMasterVolume`) calls `unlock()` and activates playback cleanly. Changing any individual channel manually sets `activePreset` to `null`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/hooks/usePomodoroTimer.test.ts src/hooks/useTasks.test.ts`  
Expected: PASS (all hook tests passing).

---

### Task 4: Studio UI Components (`StudioHeader`, `TimerStage`, `AmbientMixer`, `TaskList`, `SettingsModal`)

**Files:**
- Create: `pomodoro-studyo/src/components/StudioHeader.tsx`
- Create: `pomodoro-studyo/src/components/TimerStage.tsx`
- Create: `pomodoro-studyo/src/components/AmbientMixer.tsx`
- Create: `pomodoro-studyo/src/components/TaskList.tsx`
- Create: `pomodoro-studyo/src/components/SettingsModal.tsx`
- Test: `pomodoro-studyo/src/components/StudioComponents.test.tsx`

**Interfaces:**
- `StudioHeader`: `{ phase: TimerPhase; isRunning: boolean; dailyStats: DailyStats; isZenMode: boolean; onOpenSettings: () => void; onToggleZen: () => void }`
- `TimerStage`: `{ phase: TimerPhase; isRunning: boolean; remainingMs: number; progress: number; cycleFocusCount: number; longBreakInterval: number; activeTask: TaskItem | null; isZenMode: boolean; onSelectPhase: (phase: TimerPhase) => void; onToggle: () => void; onReset: () => void; onSkip: () => void }`
- `AmbientMixer`: `{ mixer: MixerState; isAudioActive: boolean; onSetMasterVolume: (v: number) => void; onToggleMasterMute: () => void; onSetChannelVolume: (c: ChannelId, v: number) => void; onToggleChannel: (c: ChannelId) => void; onApplyPreset: (p: PresetId) => void }`
- `TaskList`: `{ tasks: TaskItem[]; activeTaskId: string | null; completedCount: number; onAddTask: (title: string, est: number) => void; onToggleTask: (id: string) => void; onDeleteTask: (id: string) => void; onSetActiveTask: (id: string | null) => void; onAdjustEstimate: (id: string, delta: number) => void; onClearCompleted: () => void }`
- `SettingsModal`: `{ isOpen: boolean; settings: TimerSettings; onChange: (next: TimerSettings) => void; onClose: () => void }`

- [ ] **Step 1: Write the failing component tests in `src/components/StudioComponents.test.tsx`**

Test:
- `TimerStage` renders formatted `25:00`, switches phase tabs (`Odak`, `Kısa Mola`, `Uzun Mola`), triggers `onToggle` (`Başlat` / `Duraklat`), `onReset`, and `onSkip`, and displays active task title + `completed/estimated`.
- `AmbientMixer` renders all 3 presets (`Yağmurlu Gece`, `Kafe Köşesi`, `Derin Odak`) and 3 accessible channel sliders (`Yağmur`, `Kafe`, `Beyaz Gürültü`) plus Master mute button, invoking callbacks cleanly.
- `TaskList` adds a task with custom estimate via form submission, toggles completion, selects active task, and renders `Tamamlananları temizle` only when `completedCount > 0`.
- `SettingsModal` renders with `role="dialog"` and `aria-modal="true"` when open, updates duration/toggle settings with clamped bounds, and invokes `onClose` on backdrop/close button click.

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/components/StudioComponents.test.tsx`  
Expected: FAIL (missing component files).

- [ ] **Step 3: Implement all 5 Studio UI components**

Design implementation details strictly following the spec and UI/UX Pro Max:
- `StudioHeader.tsx`: Compact studio bar with tactile LED dot (subtle pulse while running), `Pomodoro Stüdyo` wordmark, mono daily summary pill (`{completedSessions} oturum · {focusedMinutes} dk`), Settings icon+label button, and `Zen Modu` / `Zen'den Çık` toggle button.
- `TimerStage.tsx`:
  - Segmented phase switcher (`Odak`, `Kısa Mola`, `Uzun Mola`) with clear active state and phase accent dot.
  - SVG radial dial (`viewBox="0 0 320 320"`) with 60 fine analog degree tick marks around the perimeter, subtle track ring (`--color-border`), animated progress arc colored by phase (`--color-focus` / `--color-break` / `--color-long-break`), and optional soft radial glow when running (disabled under `prefers-reduced-motion`).
  - Centered `JetBrains Mono` `tabular-nums` readout (`clamp(3.25rem, 7vw, 5rem)`), phase subtitle + cycle dots (e.g., 4 small tactile LED pips showing progress toward Long Break).
  - Active task focus strip underneath the dial showing active task title + `completed/estimated` mono badge (or calm prompt *"Odaklanmak için listeden bir görev seç"*).
  - Transport bar: `Sıfırla` (44px+ icon button), primary pill CTA (`Başlat`/`Duraklat`, using WCAG AA verified `--color-focus-solid` + `#FFFFFF` in Focus, `--color-break` + `#091914` in Short Break, `--color-long-break` + `#081822` in Long Break), `Atla` (44px+ icon button).
  - Compact keyboard legend row (`Space` Başlat · `R` Sıfırla · `M` Sessiz · `Z` Zen) hidden on very small touch screens (`hidden sm:flex`).
- `AmbientMixer.tsx`:
  - Console panel header with `ORTAM MİKSERİ` mono label, status pill (`Aktif` / `Sessiz` / `Hazır`), Master Mute toggle button (`Volume2`/`VolumeX`), and Master Volume slider.
  - 3 scene preset chips (`Yağmurlu Gece`, `Kafe Köşesi`, `Derin Odak`) using Lucide icons (`CloudRain`, `Coffee`, `Waves`) with highlighted active preset styling.
  - 3 tactile channel rows (`Yağmur`, `Kafe`, `Beyaz Gürültü`): channel toggle button with glowing LED indicator when audible, styled range input with dynamic illuminated fill gradient, and right-aligned `JetBrains Mono` percentage (`tabular-nums`).
- `TaskList.tsx`:
  - Header with `GÜNLÜK GÖREVLER`, mono progress counter (`completed/total`), and conditional `Tamamlananları temizle` button.
  - Quick-add form: text input (`"Yeni bir odak görevi ekle..."`), Pomodoro estimate stepper (`-`, mono count, `+`), and submit button (`Ekle`).
  - Scrollable task list (`lg:max-h-[340px] lg:overflow-y-auto` on desktop so panel stays balanced) with each task showing: 44px accessible checkbox, clickable task title area to set/toggle active task (`border-l-2` focus highlight + `"Aktif"` pill), inline estimate `-`/`+` & `completed/estimated` pill, and accessible delete button (`Trash2`).
  - Calm minimalist empty state with `ListChecks` Lucide icon.
- `SettingsModal.tsx`:
  - Portal/fixed overlay with backdrop blur, accessible dialog header & close button (`X`), numeric inputs for `Odak (dk)`, `Kısa Mola (dk)`, `Uzun Mola (dk)`, `Uzun Mola Aralığı (oturum)`, plus clean accessible switch buttons for `Sonraki faza otomatik geç` and `Bitiş zili`.

- [ ] **Step 4: Run tests to verify they pass**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/components/StudioComponents.test.tsx`  
Expected: PASS (all component tests passing).

---

### Task 5: App Integration, Keyboard Shortcuts, Zen Mode & Persistence

**Files:**
- Modify: `pomodoro-studyo/src/App.tsx`
- Modify: `pomodoro-studyo/src/main.tsx`
- Test: `pomodoro-studyo/src/App.test.tsx`

**Interfaces:**
- Consumes: `loadStudioState`, `saveStudioState`, `getLocalDateKey`, `normalizeDailyStats` from `src/utils/storage.ts`; all 3 hooks from `src/hooks/*`; all 5 components from `src/components/*`.

- [ ] **Step 1: Write the failing integration tests in `src/App.test.tsx`**

Test:
- Renders full studio layout (Header, TimerStage, AmbientMixer, TaskList) with Turkish copy and zero emoji icons.
- **Review Focus #3:** Pressing `Space`, `R`, `M`, `Z` triggers timer toggle, timer reset, mixer mute, and Zen Mode toggle respectively — EXCEPT when focus is inside the task `<input>` or while SettingsModal is open; pressing `Esc` closes SettingsModal first, and pressing `Esc` when modal is closed exits Zen Mode.
- Completing a full Focus session naturally updates the daily summary (`1 oturum · 25 dk`) and increments the active task's completed Pomodoro counter (`1/2`), persisting to `localStorage`.
- Clicking a task activates it in the TimerStage active task strip; toggling Zen Mode hides the right-hand mixer & task panels cleanly.

- [ ] **Step 2: Run test to verify it fails**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run src/App.test.tsx`  
Expected: FAIL.

- [ ] **Step 3: Implement `pomodoro-studyo/src/App.tsx` and verify `src/main.tsx`**

Wire:
- Lazy initializer calling `loadStudioState()` once on mount.
- Persistence `useEffect` saving `{ settings, tasks, activeTaskId, dailyStats, mixer }` via `saveStudioState()` whenever any persisted slice changes.
- `handlePhaseComplete`: if `settings.soundEnabled`, calls `playChime()`; if `completedPhase === 'focus'`, rolls over `dailyStats` if midnight crossed (`normalizeDailyStats(prev, getLocalDateKey())`), increments `completedSessions + 1` and `focusedMinutes + settings.focusMinutes`, and calls `incrementActiveTaskPomodoro()`.
- Global `keydown` handler guarding `isEditableTarget(event.target)` (`INPUT`, `TEXTAREA`, `SELECT`, `isContentEditable`) and `isSettingsOpen` (allowing only `Escape` when modal is open).
- Responsive layout:
  - Normal desktop (`lg:grid lg:grid-cols-12 lg:gap-6 lg:items-start`): `TimerStage` in `lg:col-span-7`, right column (`lg:col-span-5 flex flex-col gap-6`) with `AmbientMixer` + `TaskList`.
  - Mobile (`<1024px`): flex column ordering `TimerStage` (`order-1`), `TaskList` (`order-2`), `AmbientMixer` (`order-3`) using CSS Grid/Flex order without duplicating DOM nodes! (Hint: make `TimerStage`, `TaskList`, and `AmbientMixer` direct children of a 12-col CSS grid on `lg:` where `TimerStage` spans `lg:col-span-7 lg:row-span-2`, `AmbientMixer` sits at `lg:col-span-5 lg:col-start-8 lg:row-start-1`, and `TaskList` sits at `lg:col-span-5 lg:col-start-8 lg:row-start-2`, while on mobile DOM order is `TimerStage` -> `TaskList` -> `AmbientMixer`! Zero duplicated state, exact spec mobile & desktop layout!)
  - Zen Mode: centers `TimerStage` (`max-w-2xl mx-auto`) and hides `AmbientMixer` and `TaskList`.

- [ ] **Step 4: Run full unit & integration test suite**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx vitest run`  
Expected: PASS (100% of test suites green).

---

### Task 6: Production Build & Real Browser Verification (`/webapp-testing`)

**Files:**
- Verify: `pomodoro-studyo` production build (`npm run build`)
- Run: Playwright browser verification script capturing desktop (`1440×900`), laptop (`1024×768`), Zen Mode, Settings Modal, and mobile (`375×812`) screenshots in conversation scratch/artifact directory.

- [ ] **Step 1: Type-check and build production bundle**

Run: `cd /Users/yusuf/Desktop/skils/pomodoro-studyo && npx tsc --noEmit && npm run build`  
Expected: Exit code `0`, clean `dist/` output, zero TypeScript errors.

- [ ] **Step 2: Run `/webapp-testing` Playwright verification against live local server**

Read `/Users/yusuf/.gemini/config/plugins/web-dev-trio/skills/webapp-testing/SKILL.md` first, start the Vite server, and run a Playwright verification script that:
1. Opens the live app at `1440×900` (desktop), `1024×768` (laptop), and `375×812` (mobile).
2. Asserts zero `console.error` and zero `pageerror` events across all interactions.
3. Asserts zero horizontal overflow (`document.documentElement.scrollWidth <= window.innerWidth`) on all 3 viewports.
4. Exercises real user flows: add a task, select it as active, activate `"Yağmurlu Gece"` preset, start & pause the timer, open/close Settings modal, toggle Zen Mode.
5. Captures screenshots (desktop console, desktop Zen Mode, mobile view) and inspects each screenshot visually via `read_file` to verify typography, alignment, contrast, and polish.
6. Fixes any visual or runtime issue found and re-verifies before completion.
