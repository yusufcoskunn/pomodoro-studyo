export type TimerPhase = 'focus' | 'shortBreak' | 'longBreak';

export type ChannelId = 'rain' | 'cafe' | 'whiteNoise';

export type PresetId = 'rainyNight' | 'cafeCorner' | 'deepFocus';

export interface TimerSettings {
  focusMinutes: number;
  shortBreakMinutes: number;
  longBreakMinutes: number;
  longBreakInterval: number;
  autoStartNext: boolean;
  soundEnabled: boolean;
}

export interface TaskItem {
  id: string;
  title: string;
  estimatedPomodoros: number;
  completedPomodoros: number;
  completed: boolean;
  createdAt: number;
}

export interface DailyStats {
  date: string;
  completedSessions: number;
  focusedMinutes: number;
}

export interface ChannelState {
  volume: number;
  enabled: boolean;
}

export interface MixerState {
  masterVolume: number;
  muted: boolean;
  channels: Record<ChannelId, ChannelState>;
  activePreset: PresetId | null;
}

export interface PersistedStudioState {
  settings: TimerSettings;
  tasks: TaskItem[];
  activeTaskId: string | null;
  dailyStats: DailyStats;
  mixer: MixerState;
}

export const STORAGE_KEY = 'pomodoro-studyo:v1';

export const LIMITS = {
  focusMinutes: { min: 1, max: 90 },
  shortBreakMinutes: { min: 1, max: 30 },
  longBreakMinutes: { min: 5, max: 60 },
  longBreakInterval: { min: 2, max: 8 },
  estimatedPomodoros: { min: 1, max: 12 },
  volume: { min: 0, max: 100 },
} as const;

export const DEFAULT_SETTINGS: TimerSettings = {
  focusMinutes: 25,
  shortBreakMinutes: 5,
  longBreakMinutes: 15,
  longBreakInterval: 4,
  autoStartNext: false,
  soundEnabled: true,
};

export interface MixerPresetDefinition {
  id: PresetId;
  label: string;
  description: string;
  channels: Record<ChannelId, ChannelState>;
}

export const MIXER_PRESETS: Record<PresetId, MixerPresetDefinition> = {
  rainyNight: {
    id: 'rainyNight',
    label: 'Yağmurlu Gece',
    description: 'Yoğun yağmur ve hafif beyaz gürültü',
    channels: {
      rain: { volume: 70, enabled: true },
      cafe: { volume: 0, enabled: false },
      whiteNoise: { volume: 15, enabled: true },
    },
  },
  cafeCorner: {
    id: 'cafeCorner',
    label: 'Kafe Köşesi',
    description: 'Sıcak kafe uğultusu ve ince yağmur',
    channels: {
      rain: { volume: 20, enabled: true },
      cafe: { volume: 65, enabled: true },
      whiteNoise: { volume: 0, enabled: false },
    },
  },
  deepFocus: {
    id: 'deepFocus',
    label: 'Derin Odak',
    description: 'Dengeli yağmur ve beyaz gürültü perdesi',
    channels: {
      rain: { volume: 35, enabled: true },
      cafe: { volume: 0, enabled: false },
      whiteNoise: { volume: 40, enabled: true },
    },
  },
};

export const DEFAULT_MIXER_STATE: MixerState = {
  masterVolume: 75,
  muted: false,
  channels: {
    rain: { volume: 50, enabled: false },
    cafe: { volume: 35, enabled: false },
    whiteNoise: { volume: 20, enabled: false },
  },
  activePreset: null,
};

export const PHASE_META: Record<
  TimerPhase,
  { label: string; shortLabel: string; accentVar: string; softVar: string }
> = {
  focus: {
    label: 'Odak',
    shortLabel: 'Odak',
    accentVar: 'var(--color-focus)',
    softVar: 'var(--color-focus-soft)',
  },
  shortBreak: {
    label: 'Kısa Mola',
    shortLabel: 'Kısa Mola',
    accentVar: 'var(--color-break)',
    softVar: 'var(--color-break-soft)',
  },
  longBreak: {
    label: 'Uzun Mola',
    shortLabel: 'Uzun Mola',
    accentVar: 'var(--color-long-break)',
    softVar: 'var(--color-long-break-soft)',
  },
};
