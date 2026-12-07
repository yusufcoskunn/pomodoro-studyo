import { Clock, Maximize2, Minimize2, SlidersHorizontal } from 'lucide-react';
import { PHASE_META, type DailyStats, type TimerPhase } from '../types/studio';

interface StudioHeaderProps {
  phase: TimerPhase;
  isRunning: boolean;
  dailyStats: DailyStats;
  isZenMode: boolean;
  onOpenSettings: () => void;
  onToggleZen: () => void;
}

export function StudioHeader({
  phase,
  isRunning,
  dailyStats,
  isZenMode,
  onOpenSettings,
  onToggleZen,
}: StudioHeaderProps) {
  const phaseAccent = PHASE_META[phase].accentVar;

  return (
    <header className="w-full border-b border-[var(--color-border)] bg-[var(--color-bg)]/85 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3.5 sm:px-6 lg:px-8">
        {/* Brand + Studio Live LED */}
        <div className="flex items-center gap-3 min-w-0">
          <div
            className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] shadow-inner"
            aria-hidden="true"
          >
            <span
              className={`h-2.5 w-2.5 rounded-full transition-all duration-300 ${
                isRunning ? 'animate-studio-breathe' : ''
              }`}
              style={{
                backgroundColor: isRunning ? phaseAccent : 'var(--color-border-strong)',
                boxShadow: isRunning ? `0 0 12px ${phaseAccent}` : 'none',
              }}
            />
          </div>
          <div className="min-w-0">
            <h1 className="truncate text-sm font-semibold tracking-tight text-[var(--color-text)] sm:text-base">
              Pomodoro Stüdyo
            </h1>
            <p className="font-mono-studio text-[11px] uppercase tracking-[0.14em] text-[var(--color-text-muted)]">
              {isRunning ? `${PHASE_META[phase].label} · Aktif` : 'Odak Konsolu'}
            </p>
          </div>
        </div>

        {/* Daily Stats + Actions */}
        <div className="flex items-center gap-2 sm:gap-2.5">
          <div
            className="flex items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-xs text-[var(--color-text-muted)]"
            aria-label="Günlük odak özeti"
          >
            <Clock className="h-3.5 w-3.5 shrink-0 text-[var(--color-focus)]" aria-hidden="true" />
            <span className="font-mono-studio text-[var(--color-text)]">
              {dailyStats.completedSessions} oturum
            </span>
            <span aria-hidden="true" className="text-[var(--color-border-strong)]">
              ·
            </span>
            <span className="font-mono-studio text-[var(--color-text-muted)]">
              {dailyStats.focusedMinutes} dk
            </span>
          </div>

          <button
            type="button"
            onClick={onOpenSettings}
            aria-label="Ayarlar"
            className="inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] px-3 py-2 text-sm font-medium text-[var(--color-text-muted)] transition-colors duration-200 hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            <SlidersHorizontal className="h-4 w-4 shrink-0" aria-hidden="true" />
            <span className="hidden sm:inline">Ayarlar</span>
          </button>

          <button
            type="button"
            onClick={onToggleZen}
            aria-pressed={isZenMode}
            aria-label={isZenMode ? "Zen Modu'ndan çık" : 'Zen Modu'}
            className={`inline-flex min-h-[44px] min-w-[44px] items-center justify-center gap-2 rounded-xl border px-3 py-2 text-sm font-medium transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
              isZenMode
                ? 'border-[var(--color-focus)] bg-[var(--color-focus-soft)] text-[var(--color-text)]'
                : 'border-[var(--color-border)] bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)]'
            }`}
          >
            {isZenMode ? (
              <Minimize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            ) : (
              <Maximize2 className="h-4 w-4 shrink-0" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">{isZenMode ? "Zen'den Çık" : 'Zen Modu'}</span>
          </button>
        </div>
      </div>
    </header>
  );
}
