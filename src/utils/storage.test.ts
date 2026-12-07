import { beforeEach, describe, expect, it } from 'vitest';
import { STORAGE_KEY } from '../types/studio';
import {
  getLocalDateKey,
  loadStudioState,
  normalizeDailyStats,
  saveStudioState,
} from './storage';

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
    yesterday.dailyStats = {
      date: '2026-12-06',
      completedSessions: 3,
      focusedMinutes: 120,
    };
    yesterday.tasks = [
      {
        id: 't1',
        title: 'Test yaz',
        estimatedPomodoros: 2,
        completedPomodoros: 1,
        completed: false,
        createdAt: 1,
      },
    ];
    yesterday.activeTaskId = 't1';
    saveStudioState(yesterday);

    const today = loadStudioState('2026-12-07');
    expect(today.dailyStats).toEqual({
      date: '2026-12-07',
      completedSessions: 0,
      focusedMinutes: 0,
    });
    expect(today.settings.focusMinutes).toBe(40);
    expect(today.tasks).toHaveLength(1);
    expect(today.activeTaskId).toBe('t1');
  });

  it('formats local date keys as YYYY-MM-DD and normalizes negative stats', () => {
    expect(getLocalDateKey(new Date(2026, 11, 7))).toBe('2026-12-07');
    expect(
      normalizeDailyStats(
        { date: '2026-12-07', completedSessions: -2, focusedMinutes: -5 },
        '2026-12-07',
      ),
    ).toEqual({
      date: '2026-12-07',
      completedSessions: 0,
      focusedMinutes: 0,
    });
  });
});
