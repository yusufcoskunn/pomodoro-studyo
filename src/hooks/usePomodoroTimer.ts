import { useCallback, useEffect, useRef, useState } from 'react';
import { PHASE_META, type TimerPhase, type TimerSettings } from '../types/studio';

export function getPhaseDurationMs(phase: TimerPhase, settings: TimerSettings): number {
  if (phase === 'focus') return settings.focusMinutes * 60_000;
  if (phase === 'shortBreak') return settings.shortBreakMinutes * 60_000;
  return settings.longBreakMinutes * 60_000;
}

export function formatRemainingTime(remainingMs: number): string {
  const totalSeconds = Math.max(0, Math.ceil(remainingMs / 1000));
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

export interface UsePomodoroTimerOptions {
  settings: TimerSettings;
  onPhaseComplete: (completedPhase: TimerPhase) => void;
  onStartGesture?: () => void;
}

export function usePomodoroTimer({
  settings,
  onPhaseComplete,
  onStartGesture,
}: UsePomodoroTimerOptions) {
  const [phase, setPhase] = useState<TimerPhase>('focus');
  const [isRunning, setIsRunning] = useState(false);
  const [remainingMs, setRemainingMs] = useState(() =>
    getPhaseDurationMs('focus', settings),
  );
  const [cycleFocusCount, setCycleFocusCount] = useState(0);

  const endTimestampRef = useRef<number | null>(null);
  const completedLockRef = useRef(false);
  const prevTotalMsRef = useRef(getPhaseDurationMs('focus', settings));
  const onPhaseCompleteRef = useRef(onPhaseComplete);
  onPhaseCompleteRef.current = onPhaseComplete;

  const settingsRef = useRef(settings);
  settingsRef.current = settings;

  const totalMs = getPhaseDurationMs(phase, settings);

  // If user edits phase duration while paused at full (or greater) duration, refresh remainingMs
  useEffect(() => {
    const prevTotal = prevTotalMsRef.current;
    prevTotalMsRef.current = totalMs;
    if (!isRunning && (remainingMs === prevTotal || remainingMs > totalMs)) {
      setRemainingMs(totalMs);
    }
  }, [totalMs, isRunning, remainingMs]);

  // Dynamic browser tab title
  useEffect(() => {
    if (isRunning) {
      document.title = `${formatRemainingTime(remainingMs)} · ${PHASE_META[phase].label} — Pomodoro Stüdyo`;
    } else {
      document.title = 'Pomodoro Stüdyo';
    }
    return () => {
      document.title = 'Pomodoro Stüdyo';
    };
  }, [isRunning, remainingMs, phase]);

  const start = useCallback(() => {
    onStartGesture?.();
    completedLockRef.current = false;
    setIsRunning((prev) => {
      if (prev) return prev;
      const baseMs = remainingMs > 0 ? remainingMs : getPhaseDurationMs(phase, settingsRef.current);
      if (remainingMs <= 0) {
        setRemainingMs(baseMs);
      }
      endTimestampRef.current = Date.now() + baseMs;
      return true;
    });
  }, [onStartGesture, phase, remainingMs]);

  const pause = useCallback(() => {
    if (endTimestampRef.current !== null) {
      setRemainingMs(Math.max(0, endTimestampRef.current - Date.now()));
    }
    endTimestampRef.current = null;
    setIsRunning(false);
  }, []);

  const toggle = useCallback(() => {
    if (isRunning) {
      pause();
    } else {
      start();
    }
  }, [isRunning, pause, start]);

  const reset = useCallback(() => {
    endTimestampRef.current = null;
    completedLockRef.current = false;
    setIsRunning(false);
    setRemainingMs(getPhaseDurationMs(phase, settingsRef.current));
  }, [phase]);

  const selectPhase = useCallback((nextPhase: TimerPhase) => {
    endTimestampRef.current = null;
    completedLockRef.current = false;
    setIsRunning(false);
    setPhase(nextPhase);
    const nextDuration = getPhaseDurationMs(nextPhase, settingsRef.current);
    prevTotalMsRef.current = nextDuration;
    setRemainingMs(nextDuration);
  }, []);

  const skip = useCallback(() => {
    endTimestampRef.current = null;
    completedLockRef.current = false;
    setIsRunning(false);

    const nextPhase: TimerPhase =
      phase === 'focus'
        ? (cycleFocusCount + 1) % settingsRef.current.longBreakInterval === 0
          ? 'longBreak'
          : 'shortBreak'
        : 'focus';

    const nextDuration = getPhaseDurationMs(nextPhase, settingsRef.current);
    prevTotalMsRef.current = nextDuration;
    setPhase(nextPhase);
    setRemainingMs(nextDuration);
  }, [phase, cycleFocusCount]);

  // Drift-free interval tick while running
  useEffect(() => {
    if (!isRunning) return;

    if (endTimestampRef.current === null) {
      endTimestampRef.current = Date.now() + remainingMs;
    }

    const tick = () => {
      if (endTimestampRef.current === null) return;
      const nextRemaining = Math.max(0, endTimestampRef.current - Date.now());
      setRemainingMs(nextRemaining);

      if (nextRemaining === 0 && !completedLockRef.current) {
        completedLockRef.current = true;
        endTimestampRef.current = null;

        const currentSettings = settingsRef.current;
        let nextCycleCount = cycleFocusCount;
        let nextPhase: TimerPhase;

        if (phase === 'focus') {
          nextCycleCount = cycleFocusCount + 1;
          nextPhase =
            nextCycleCount % currentSettings.longBreakInterval === 0
              ? 'longBreak'
              : 'shortBreak';
          setCycleFocusCount(nextCycleCount);
        } else {
          nextPhase = 'focus';
        }

        onPhaseCompleteRef.current(phase);

        const nextDuration = getPhaseDurationMs(nextPhase, currentSettings);
        prevTotalMsRef.current = nextDuration;
        setPhase(nextPhase);
        setRemainingMs(nextDuration);

        if (currentSettings.autoStartNext) {
          completedLockRef.current = false;
          endTimestampRef.current = Date.now() + nextDuration;
          setIsRunning(true);
        } else {
          setIsRunning(false);
        }
      }
    };

    const intervalId = window.setInterval(tick, 200);
    return () => {
      window.clearInterval(intervalId);
    };
  }, [isRunning, phase, cycleFocusCount, remainingMs]);

  const progress = totalMs > 0 ? Math.min(1, Math.max(0, (totalMs - remainingMs) / totalMs)) : 0;

  return {
    phase,
    isRunning,
    remainingMs,
    totalMs,
    progress,
    cycleFocusCount,
    start,
    pause,
    toggle,
    reset,
    skip,
    selectPhase,
  };
}
