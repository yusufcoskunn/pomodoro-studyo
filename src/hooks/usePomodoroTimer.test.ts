import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_SETTINGS, type TimerSettings } from '../types/studio';
import { usePomodoroTimer } from './usePomodoroTimer';

describe('usePomodoroTimer', () => {
  beforeEach(() => {
    vi.useFakeTimers();
    vi.setSystemTime(new Date('2026-12-07T10:00:00.000Z'));
    document.title = 'Pomodoro Stüdyo';
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('starts paused on focus phase and uses drift-free Date.now() delta', () => {
    const onPhaseComplete = vi.fn();
    const onStartGesture = vi.fn();
    const { result } = renderHook(() =>
      usePomodoroTimer({
        settings: DEFAULT_SETTINGS,
        onPhaseComplete,
        onStartGesture,
      }),
    );

    expect(result.current.phase).toBe('focus');
    expect(result.current.isRunning).toBe(false);
    expect(result.current.remainingMs).toBe(25 * 60_000);

    act(() => {
      result.current.start();
    });

    expect(onStartGesture).toHaveBeenCalledTimes(1);
    expect(result.current.isRunning).toBe(true);
    expect(document.title).toContain('Odak — Pomodoro Stüdyo');

    act(() => {
      vi.advanceTimersByTime(60_000);
    });

    expect(result.current.remainingMs).toBe(24 * 60_000);

    act(() => {
      result.current.pause();
    });

    expect(result.current.isRunning).toBe(false);
    expect(document.title).toBe('Pomodoro Stüdyo');
  });

  it('completes focus sessions naturally and advances to shortBreak then longBreak after interval', () => {
    const onPhaseComplete = vi.fn();
    const settings: TimerSettings = {
      ...DEFAULT_SETTINGS,
      focusMinutes: 1,
      shortBreakMinutes: 1,
      longBreakMinutes: 5,
      longBreakInterval: 2,
      autoStartNext: false,
    };

    const { result } = renderHook(() =>
      usePomodoroTimer({ settings, onPhaseComplete }),
    );

    // Focus #1 -> shortBreak
    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(60_400);
    });

    expect(onPhaseComplete).toHaveBeenCalledTimes(1);
    expect(onPhaseComplete).toHaveBeenLastCalledWith('focus');
    expect(result.current.phase).toBe('shortBreak');
    expect(result.current.isRunning).toBe(false);
    expect(result.current.cycleFocusCount).toBe(1);

    // Skip shortBreak -> focus (does NOT call onPhaseComplete)
    act(() => {
      result.current.skip();
    });
    expect(onPhaseComplete).toHaveBeenCalledTimes(1);
    expect(result.current.phase).toBe('focus');

    // Focus #2 -> longBreak (since longBreakInterval = 2)
    act(() => {
      result.current.start();
    });
    act(() => {
      vi.advanceTimersByTime(60_400);
    });

    expect(onPhaseComplete).toHaveBeenCalledTimes(2);
    expect(result.current.phase).toBe('longBreak');
    expect(result.current.remainingMs).toBe(5 * 60_000);
  });

  it('updates remainingMs when settings change while paused at full duration', () => {
    const onPhaseComplete = vi.fn();
    const { result, rerender } = renderHook(
      ({ settings }) => usePomodoroTimer({ settings, onPhaseComplete }),
      { initialProps: { settings: DEFAULT_SETTINGS } },
    );

    expect(result.current.remainingMs).toBe(25 * 60_000);

    rerender({ settings: { ...DEFAULT_SETTINGS, focusMinutes: 40 } });
    expect(result.current.remainingMs).toBe(40 * 60_000);
  });
});
