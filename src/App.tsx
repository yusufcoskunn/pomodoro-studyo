import { useCallback, useEffect, useState } from 'react';
import { AmbientMixer } from './components/AmbientMixer';
import { SettingsModal } from './components/SettingsModal';
import { StudioHeader } from './components/StudioHeader';
import { TaskList } from './components/TaskList';
import { TimerStage } from './components/TimerStage';
import { useAmbientMixer } from './hooks/useAmbientMixer';
import { usePomodoroTimer } from './hooks/usePomodoroTimer';
import { useTasks } from './hooks/useTasks';
import type { DailyStats, TimerPhase, TimerSettings } from './types/studio';
import {
  getLocalDateKey,
  loadStudioState,
  normalizeDailyStats,
  saveStudioState,
} from './utils/storage';

function isEditableElement(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  if (tag === 'INPUT' || tag === 'TEXTAREA' || tag === 'SELECT') return true;
  if (target.isContentEditable) return true;
  return false;
}

export function App() {
  const [initialState] = useState(() => loadStudioState());

  const [settings, setSettings] = useState<TimerSettings>(initialState.settings);
  const [dailyStats, setDailyStats] = useState<DailyStats>(initialState.dailyStats);
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [isZenMode, setIsZenMode] = useState(false);

  const {
    tasks,
    activeTaskId,
    activeTask,
    completedCount,
    addTask,
    toggleTask,
    deleteTask,
    setActiveTask,
    adjustEstimate,
    incrementActiveTaskPomodoro,
    clearCompleted,
  } = useTasks(initialState.tasks, initialState.activeTaskId);

  const {
    mixer,
    isAudioActive,
    setMasterVolume,
    toggleMasterMute,
    setChannelVolume,
    toggleChannel,
    applyPreset,
    unlockAudio,
    playChime,
  } = useAmbientMixer(initialState.mixer);

  const handlePhaseComplete = useCallback(
    (completedPhase: TimerPhase) => {
      if (settings.soundEnabled) {
        playChime();
      }

      if (completedPhase === 'focus') {
        const todayKey = getLocalDateKey();
        setDailyStats((prev) => {
          const normalized = normalizeDailyStats(prev, todayKey);
          return {
            date: todayKey,
            completedSessions: normalized.completedSessions + 1,
            focusedMinutes: normalized.focusedMinutes + settings.focusMinutes,
          };
        });
        incrementActiveTaskPomodoro();
      }
    },
    [settings.soundEnabled, settings.focusMinutes, playChime, incrementActiveTaskPomodoro],
  );

  const timer = usePomodoroTimer({
    settings,
    onPhaseComplete: handlePhaseComplete,
    onStartGesture: unlockAudio,
  });

  // Persist settings, tasks, activeTaskId, dailyStats, and mixer state
  useEffect(() => {
    saveStudioState({
      settings,
      tasks,
      activeTaskId,
      dailyStats,
      mixer,
    });
  }, [settings, tasks, activeTaskId, dailyStats, mixer]);

  // Global keyboard shortcuts with input and modal guards
  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.metaKey || event.ctrlKey || event.altKey) return;

      if (event.key === 'Escape') {
        if (isSettingsOpen) {
          event.preventDefault();
          setIsSettingsOpen(false);
          return;
        }
        if (isZenMode) {
          event.preventDefault();
          setIsZenMode(false);
        }
        return;
      }

      if (isSettingsOpen || isEditableElement(event.target)) return;

      if (event.code === 'Space' || event.key === ' ') {
        // Avoid double-toggling when a focused button handles Space natively
        if (event.target instanceof HTMLButtonElement) return;
        event.preventDefault();
        timer.toggle();
        return;
      }

      const lower = event.key.toLowerCase();
      if (lower === 'r') {
        event.preventDefault();
        timer.reset();
      } else if (lower === 'm') {
        event.preventDefault();
        toggleMasterMute();
      } else if (lower === 'z') {
        event.preventDefault();
        setIsZenMode((prev) => !prev);
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [isSettingsOpen, isZenMode, timer, toggleMasterMute]);

  return (
    <div className="flex min-h-dvh flex-col bg-[var(--color-bg)] text-[var(--color-text)]">
      <StudioHeader
        phase={timer.phase}
        isRunning={timer.isRunning}
        dailyStats={dailyStats}
        isZenMode={isZenMode}
        onOpenSettings={() => setIsSettingsOpen(true)}
        onToggleZen={() => setIsZenMode((prev) => !prev)}
      />

      <main className="mx-auto flex w-full max-w-7xl flex-1 flex-col justify-center px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {isZenMode ? (
          <div className="mx-auto w-full max-w-2xl">
            <TimerStage
              phase={timer.phase}
              isRunning={timer.isRunning}
              remainingMs={timer.remainingMs}
              progress={timer.progress}
              cycleFocusCount={timer.cycleFocusCount}
              longBreakInterval={settings.longBreakInterval}
              activeTask={activeTask}
              isZenMode={true}
              onSelectPhase={timer.selectPhase}
              onToggle={timer.toggle}
              onReset={timer.reset}
              onSkip={timer.skip}
            />
          </div>
        ) : (
          <div className="flex flex-col gap-5 lg:grid lg:grid-cols-12 lg:items-start lg:gap-6">
            <div className="lg:col-span-7 lg:row-span-2">
              <TimerStage
                phase={timer.phase}
                isRunning={timer.isRunning}
                remainingMs={timer.remainingMs}
                progress={timer.progress}
                cycleFocusCount={timer.cycleFocusCount}
                longBreakInterval={settings.longBreakInterval}
                activeTask={activeTask}
                isZenMode={false}
                onSelectPhase={timer.selectPhase}
                onToggle={timer.toggle}
                onReset={timer.reset}
                onSkip={timer.skip}
              />
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-2">
              <TaskList
                tasks={tasks}
                activeTaskId={activeTaskId}
                completedCount={completedCount}
                onAddTask={addTask}
                onToggleTask={toggleTask}
                onDeleteTask={deleteTask}
                onSetActiveTask={setActiveTask}
                onAdjustEstimate={adjustEstimate}
                onClearCompleted={clearCompleted}
              />
            </div>

            <div className="lg:col-span-5 lg:col-start-8 lg:row-start-1">
              <AmbientMixer
                mixer={mixer}
                isAudioActive={isAudioActive}
                onSetMasterVolume={setMasterVolume}
                onToggleMasterMute={toggleMasterMute}
                onSetChannelVolume={setChannelVolume}
                onToggleChannel={toggleChannel}
                onApplyPreset={applyPreset}
              />
            </div>
          </div>
        )}
      </main>

      <SettingsModal
        isOpen={isSettingsOpen}
        settings={settings}
        onChange={setSettings}
        onClose={() => setIsSettingsOpen(false)}
      />
    </div>
  );
}

export default App;
