import { Pause, Play, RotateCcw, SkipForward, Target } from 'lucide-react';
import { formatRemainingTime } from '../hooks/usePomodoroTimer';
import { PHASE_META, type TaskItem, type TimerPhase } from '../types/studio';

interface TimerStageProps {
  phase: TimerPhase;
  isRunning: boolean;
  remainingMs: number;
  progress: number;
  cycleFocusCount: number;
  longBreakInterval: number;
  activeTask: TaskItem | null;
  isZenMode: boolean;
  onSelectPhase: (phase: TimerPhase) => void;
  onToggle: () => void;
  onReset: () => void;
  onSkip: () => void;
}

const PHASES: TimerPhase[] = ['focus', 'shortBreak', 'longBreak'];
const DIAL_SIZE = 320;
const DIAL_CENTER = DIAL_SIZE / 2;
const DIAL_RADIUS = 132;
const DIAL_CIRCUMFERENCE = 2 * Math.PI * DIAL_RADIUS;
const TICK_COUNT = 60;

function getPrimaryButtonStyle(phase: TimerPhase) {
  if (phase === 'focus') {
    return {
      backgroundColor: 'var(--color-focus-solid)',
      color: '#FFFFFF',
    };
  }
  if (phase === 'shortBreak') {
    return {
      backgroundColor: 'var(--color-break)',
      color: 'var(--color-break-on)',
    };
  }
  return {
    backgroundColor: 'var(--color-long-break)',
    color: 'var(--color-long-break-on)',
  };
}

export function TimerStage({
  phase,
  isRunning,
  remainingMs,
  progress,
  cycleFocusCount,
  longBreakInterval,
  activeTask,
  isZenMode,
  onSelectPhase,
  onToggle,
  onReset,
  onSkip,
}: TimerStageProps) {
  const accent = PHASE_META[phase].accentVar;
  const softAccent = PHASE_META[phase].softVar;
  const dashOffset = DIAL_CIRCUMFERENCE * (1 - progress);
  const completedInCycle = cycleFocusCount % longBreakInterval;

  return (
    <section
      aria-label="Pomodoro Zamanlayıcısı"
      className={`relative flex flex-col items-center justify-between rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_18px_50px_-24px_rgba(0,0,0,0.85)] transition-all duration-300 sm:p-7 ${
        isZenMode ? 'min-h-[540px] py-10 sm:py-12' : 'lg:min-h-[600px]'
      }`}
    >
      {/* Top Mode Switcher */}
      <div
        role="tablist"
        aria-label="Zamanlayıcı modu"
        className="inline-flex w-full max-w-md items-center gap-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] p-1"
      >
        {PHASES.map((itemPhase) => {
          const isActive = itemPhase === phase;
          const itemAccent = PHASE_META[itemPhase].accentVar;
          return (
            <button
              key={itemPhase}
              type="button"
              role="tab"
              aria-selected={isActive}
              onClick={() => onSelectPhase(itemPhase)}
              className={`flex min-h-[44px] flex-1 items-center justify-center gap-2 rounded-lg px-2.5 py-2 text-xs font-medium transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] sm:text-sm ${
                isActive
                  ? 'bg-[var(--color-surface-elevated)] text-[var(--color-text)] shadow-sm'
                  : 'text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
              }`}
            >
              <span
                className="h-1.5 w-1.5 rounded-full transition-opacity"
                style={{
                  backgroundColor: itemAccent,
                  opacity: isActive ? 1 : 0.35,
                }}
                aria-hidden="true"
              />
              <span>{PHASE_META[itemPhase].label}</span>
            </button>
          );
        })}
      </div>

      {/* Analog Dial + Mono Readout */}
      <div className="relative my-6 flex items-center justify-center sm:my-8">
        {/* Subtle breathing glow when running */}
        <div
          aria-hidden="true"
          className={`pointer-events-none absolute inset-4 rounded-full blur-3xl transition-opacity duration-500 ${
            isRunning ? 'animate-studio-breathe opacity-75' : 'opacity-20'
          }`}
          style={{ backgroundColor: softAccent }}
        />

        <div className="relative flex h-[270px] w-[270px] items-center justify-center sm:h-[316px] sm:w-[316px]">
          <svg
            viewBox={`0 0 ${DIAL_SIZE} ${DIAL_SIZE}`}
            className="h-full w-full -rotate-90"
            aria-hidden="true"
          >
            {/* 60 fine analog degree ticks */}
            {Array.from({ length: TICK_COUNT }).map((_, index) => {
              const angle = (index / TICK_COUNT) * 360;
              const isMajor = index % 5 === 0;
              const outerR = 152;
              const innerR = isMajor ? 143 : 147;
              const rad = (angle * Math.PI) / 180;
              const x1 = DIAL_CENTER + innerR * Math.cos(rad);
              const y1 = DIAL_CENTER + innerR * Math.sin(rad);
              const x2 = DIAL_CENTER + outerR * Math.cos(rad);
              const y2 = DIAL_CENTER + outerR * Math.sin(rad);

              return (
                <line
                  key={index}
                  x1={x1}
                  y1={y1}
                  x2={x2}
                  y2={y2}
                  stroke={isMajor ? 'var(--color-border-strong)' : 'var(--color-border)'}
                  strokeWidth={isMajor ? 1.5 : 1}
                  strokeLinecap="round"
                />
              );
            })}

            {/* Base ring track */}
            <circle
              cx={DIAL_CENTER}
              cy={DIAL_CENTER}
              r={DIAL_RADIUS}
              fill="none"
              stroke="var(--color-border)"
              strokeWidth="6"
            />

            {/* Active progress arc */}
            <circle
              cx={DIAL_CENTER}
              cy={DIAL_CENTER}
              r={DIAL_RADIUS}
              fill="none"
              stroke={accent}
              strokeWidth="6"
              strokeLinecap="round"
              strokeDasharray={DIAL_CIRCUMFERENCE}
              strokeDashoffset={dashOffset}
              style={{
                transition: 'stroke-dashoffset 220ms linear, stroke 250ms ease',
              }}
            />
          </svg>

          {/* Digital center readout */}
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <span
              className="font-mono-studio mb-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-medium uppercase tracking-[0.16em]"
              style={{
                backgroundColor: softAccent,
                color: phase === 'focus' ? 'var(--color-focus-text)' : accent,
              }}
            >
              {PHASE_META[phase].label}
            </span>

            <output
              aria-live="off"
              className="font-mono-studio select-none text-[3.5rem] font-semibold leading-none tracking-[-0.04em] text-[var(--color-text)] sm:text-[4.5rem]"
            >
              {formatRemainingTime(remainingMs)}
            </output>

            {/* Long-break cycle LED pips */}
            <div
              className="mt-4 flex items-center gap-2"
              aria-label={`Uzun mola döngüsü: ${completedInCycle} / ${longBreakInterval}`}
            >
              {Array.from({ length: longBreakInterval }).map((_, idx) => {
                const filled = idx < completedInCycle;
                return (
                  <span
                    key={idx}
                    className="h-1.5 w-4 rounded-full transition-all duration-300"
                    style={{
                      backgroundColor: filled ? accent : 'var(--color-border-strong)',
                      boxShadow: filled ? `0 0 8px ${accent}` : 'none',
                    }}
                  />
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Active Task Binding Strip */}
      <div className="mb-6 w-full max-w-md">
        {activeTask ? (
          <div className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-bg)]/80 px-4 py-2.5">
            <div className="flex min-w-0 items-center gap-2.5">
              <Target
                className="h-4 w-4 shrink-0 text-[var(--color-focus)]"
                aria-hidden="true"
              />
              <span className="truncate text-sm font-medium text-[var(--color-text)]">
                {activeTask.title}
              </span>
            </div>
            <span className="font-mono-studio shrink-0 rounded-md bg-[var(--color-surface-elevated)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">
              {activeTask.completedPomodoros}/{activeTask.estimatedPomodoros}
            </span>
          </div>
        ) : (
          <div className="flex items-center justify-center gap-2 rounded-xl border border-dashed border-[var(--color-border)] px-4 py-2.5 text-xs text-[var(--color-text-muted)]">
            <Target className="h-3.5 w-3.5 shrink-0 opacity-70" aria-hidden="true" />
            <span>Odaklanmak için listeden bir görev seç</span>
          </div>
        )}
      </div>

      {/* Transport Controls */}
      <div className="flex w-full max-w-md flex-col items-center gap-5">
        <div className="flex items-center justify-center gap-3 sm:gap-4">
          <button
            type="button"
            onClick={onReset}
            aria-label="Sıfırla"
            title="Sıfırla (R)"
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] transition-colors duration-200 hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            <RotateCcw className="h-5 w-5" aria-hidden="true" />
          </button>

          <button
            type="button"
            onClick={onToggle}
            style={getPrimaryButtonStyle(phase)}
            className="inline-flex min-h-[48px] min-w-[164px] items-center justify-center gap-2.5 rounded-xl px-7 py-3 text-base font-semibold tracking-tight shadow-lg transition-transform duration-150 hover:brightness-110 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-[var(--color-surface)]"
          >
            {isRunning ? (
              <>
                <Pause className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Duraklat</span>
              </>
            ) : (
              <>
                <Play className="h-5 w-5 fill-current" aria-hidden="true" />
                <span>Başlat</span>
              </>
            )}
          </button>

          <button
            type="button"
            onClick={onSkip}
            aria-label="Sonraki faza atla"
            title="Sonraki faza atla"
            className="inline-flex h-12 w-12 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] transition-colors duration-200 hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            <SkipForward className="h-5 w-5" aria-hidden="true" />
          </button>
        </div>

        {/* Keyboard Shortcut Legend */}
        <div className="hidden flex-wrap items-center justify-center gap-x-4 gap-y-1 text-[11px] text-[var(--color-text-muted)] sm:flex">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-studio rounded border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-1.5 py-0.5 text-[10px] text-[var(--color-text)]">
              Space
            </kbd>
            Başlat
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-studio rounded border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-1.5 py-0.5 text-[10px] text-[var(--color-text)]">
              R
            </kbd>
            Sıfırla
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-studio rounded border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-1.5 py-0.5 text-[10px] text-[var(--color-text)]">
              M
            </kbd>
            Sessiz
          </span>
          <span className="inline-flex items-center gap-1.5">
            <kbd className="font-mono-studio rounded border border-[var(--color-border-strong)] bg-[var(--color-bg)] px-1.5 py-0.5 text-[10px] text-[var(--color-text)]">
              Z
            </kbd>
            Zen
          </span>
        </div>
      </div>
    </section>
  );
}
