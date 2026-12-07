import {
  type ChannelId,
  type ChannelState,
  type DailyStats,
  DEFAULT_MIXER_STATE,
  DEFAULT_SETTINGS,
  LIMITS,
  MIXER_PRESETS,
  type MixerState,
  type PersistedStudioState,
  type PresetId,
  STORAGE_KEY,
  type TaskItem,
  type TimerSettings,
} from '../types/studio';

export function getLocalDateKey(date: Date = new Date()): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
}

export function clampNumber(value: number, min: number, max: number): number {
  if (!Number.isFinite(value)) return min;
  return Math.min(max, Math.max(min, Math.round(value)));
}

export function normalizeDailyStats(
  stats: Partial<DailyStats> | undefined,
  todayKey: string = getLocalDateKey(),
): DailyStats {
  if (!stats || typeof stats !== 'object' || stats.date !== todayKey) {
    return {
      date: todayKey,
      completedSessions: 0,
      focusedMinutes: 0,
    };
  }

  const completedSessions =
    typeof stats.completedSessions === 'number' && Number.isFinite(stats.completedSessions)
      ? Math.max(0, Math.floor(stats.completedSessions))
      : 0;
  const focusedMinutes =
    typeof stats.focusedMinutes === 'number' && Number.isFinite(stats.focusedMinutes)
      ? Math.max(0, Math.floor(stats.focusedMinutes))
      : 0;

  return {
    date: todayKey,
    completedSessions,
    focusedMinutes,
  };
}

function sanitizeSettings(raw: unknown): TimerSettings {
  if (!raw || typeof raw !== 'object') return { ...DEFAULT_SETTINGS };
  const s = raw as Record<string, unknown>;
  return {
    focusMinutes:
      typeof s.focusMinutes === 'number'
        ? clampNumber(s.focusMinutes, LIMITS.focusMinutes.min, LIMITS.focusMinutes.max)
        : DEFAULT_SETTINGS.focusMinutes,
    shortBreakMinutes:
      typeof s.shortBreakMinutes === 'number'
        ? clampNumber(s.shortBreakMinutes, LIMITS.shortBreakMinutes.min, LIMITS.shortBreakMinutes.max)
        : DEFAULT_SETTINGS.shortBreakMinutes,
    longBreakMinutes:
      typeof s.longBreakMinutes === 'number'
        ? clampNumber(s.longBreakMinutes, LIMITS.longBreakMinutes.min, LIMITS.longBreakMinutes.max)
        : DEFAULT_SETTINGS.longBreakMinutes,
    longBreakInterval:
      typeof s.longBreakInterval === 'number'
        ? clampNumber(s.longBreakInterval, LIMITS.longBreakInterval.min, LIMITS.longBreakInterval.max)
        : DEFAULT_SETTINGS.longBreakInterval,
    autoStartNext:
      typeof s.autoStartNext === 'boolean' ? s.autoStartNext : DEFAULT_SETTINGS.autoStartNext,
    soundEnabled:
      typeof s.soundEnabled === 'boolean' ? s.soundEnabled : DEFAULT_SETTINGS.soundEnabled,
  };
}

function sanitizeTasks(raw: unknown): TaskItem[] {
  if (!Array.isArray(raw)) return [];
  const tasks: TaskItem[] = [];
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue;
    const t = item as Record<string, unknown>;
    if (typeof t.id !== 'string' || !t.id.trim()) continue;
    if (typeof t.title !== 'string' || !t.title.trim()) continue;
    tasks.push({
      id: t.id,
      title: t.title.trim(),
      estimatedPomodoros:
        typeof t.estimatedPomodoros === 'number'
          ? clampNumber(
              t.estimatedPomodoros,
              LIMITS.estimatedPomodoros.min,
              LIMITS.estimatedPomodoros.max,
            )
          : 1,
      completedPomodoros:
        typeof t.completedPomodoros === 'number' && Number.isFinite(t.completedPomodoros)
          ? Math.max(0, Math.floor(t.completedPomodoros))
          : 0,
      completed: Boolean(t.completed),
      createdAt:
        typeof t.createdAt === 'number' && Number.isFinite(t.createdAt) ? t.createdAt : Date.now(),
    });
  }
  return tasks;
}

function sanitizeChannel(raw: unknown, fallback: ChannelState): ChannelState {
  if (!raw || typeof raw !== 'object') return { ...fallback };
  const c = raw as Record<string, unknown>;
  return {
    volume:
      typeof c.volume === 'number'
        ? clampNumber(c.volume, LIMITS.volume.min, LIMITS.volume.max)
        : fallback.volume,
    enabled: typeof c.enabled === 'boolean' ? c.enabled : fallback.enabled,
  };
}

function sanitizeMixer(raw: unknown): MixerState {
  if (!raw || typeof raw !== 'object') {
    return {
      ...DEFAULT_MIXER_STATE,
      channels: {
        rain: { ...DEFAULT_MIXER_STATE.channels.rain },
        cafe: { ...DEFAULT_MIXER_STATE.channels.cafe },
        whiteNoise: { ...DEFAULT_MIXER_STATE.channels.whiteNoise },
      },
    };
  }
  const m = raw as Record<string, unknown>;
  const rawChannels = (m.channels && typeof m.channels === 'object'
    ? m.channels
    : {}) as Partial<Record<ChannelId, unknown>>;
  const presetCandidate = typeof m.activePreset === 'string' ? m.activePreset : null;
  const activePreset: PresetId | null =
    presetCandidate && presetCandidate in MIXER_PRESETS
      ? (presetCandidate as PresetId)
      : null;

  return {
    masterVolume:
      typeof m.masterVolume === 'number'
        ? clampNumber(m.masterVolume, LIMITS.volume.min, LIMITS.volume.max)
        : DEFAULT_MIXER_STATE.masterVolume,
    muted: typeof m.muted === 'boolean' ? m.muted : DEFAULT_MIXER_STATE.muted,
    channels: {
      rain: sanitizeChannel(rawChannels.rain, DEFAULT_MIXER_STATE.channels.rain),
      cafe: sanitizeChannel(rawChannels.cafe, DEFAULT_MIXER_STATE.channels.cafe),
      whiteNoise: sanitizeChannel(rawChannels.whiteNoise, DEFAULT_MIXER_STATE.channels.whiteNoise),
    },
    activePreset,
  };
}

export function loadStudioState(todayKey: string = getLocalDateKey()): PersistedStudioState {
  try {
    const rawText = window.localStorage.getItem(STORAGE_KEY);
    if (!rawText) {
      return {
        settings: { ...DEFAULT_SETTINGS },
        tasks: [],
        activeTaskId: null,
        dailyStats: normalizeDailyStats(undefined, todayKey),
        mixer: sanitizeMixer(undefined),
      };
    }

    const parsed = JSON.parse(rawText) as Record<string, unknown>;
    if (!parsed || typeof parsed !== 'object') {
      throw new Error('Invalid persisted object');
    }

    const tasks = sanitizeTasks(parsed.tasks);
    const rawActiveId = typeof parsed.activeTaskId === 'string' ? parsed.activeTaskId : null;
    const validActiveTask = tasks.find((t) => t.id === rawActiveId && !t.completed);

    return {
      settings: sanitizeSettings(parsed.settings),
      tasks,
      activeTaskId: validActiveTask ? validActiveTask.id : null,
      dailyStats: normalizeDailyStats(parsed.dailyStats as Partial<DailyStats> | undefined, todayKey),
      mixer: sanitizeMixer(parsed.mixer),
    };
  } catch {
    return {
      settings: { ...DEFAULT_SETTINGS },
      tasks: [],
      activeTaskId: null,
      dailyStats: normalizeDailyStats(undefined, todayKey),
      mixer: sanitizeMixer(undefined),
    };
  }
}

export function saveStudioState(state: PersistedStudioState): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore quota or private-browsing storage errors silently
  }
}
