import { Check, ListChecks, Minus, Plus, Trash2 } from 'lucide-react';
import { type FormEvent, useState } from 'react';
import { LIMITS, type TaskItem } from '../types/studio';

interface TaskListProps {
  tasks: TaskItem[];
  activeTaskId: string | null;
  completedCount: number;
  onAddTask: (title: string, estimatedPomodoros: number) => void;
  onToggleTask: (id: string) => void;
  onDeleteTask: (id: string) => void;
  onSetActiveTask: (id: string | null) => void;
  onAdjustEstimate: (id: string, delta: number) => void;
  onClearCompleted: () => void;
}

export function TaskList({
  tasks,
  activeTaskId,
  completedCount,
  onAddTask,
  onToggleTask,
  onDeleteTask,
  onSetActiveTask,
  onAdjustEstimate,
  onClearCompleted,
}: TaskListProps) {
  const [title, setTitle] = useState('');
  const [estimate, setEstimate] = useState(1);

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    if (!title.trim()) return;
    onAddTask(title, estimate);
    setTitle('');
    setEstimate(1);
  };

  return (
    <section
      aria-label="Günlük Görevler"
      className="flex flex-col rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_14px_36px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3.5">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono-studio whitespace-nowrap text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text)]">
            Günlük Görevler
          </h2>
          <span className="font-mono-studio rounded-md bg-[var(--color-bg)] px-2 py-0.5 text-xs text-[var(--color-text-muted)]">
            {completedCount}/{tasks.length}
          </span>
        </div>

        {completedCount > 0 && (
          <button
            type="button"
            onClick={onClearCompleted}
            className="min-h-[36px] whitespace-nowrap rounded-lg px-2 py-1 text-xs font-medium text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            Tamamlananları temizle
          </button>
        )}
      </div>

      {/* Add Task Form */}
      <form onSubmit={handleSubmit} className="mt-4 flex flex-col gap-2.5 xl:flex-row">
        <input
          type="text"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Yeni bir odak görevi ekle..."
          aria-label="Yeni görev başlığı"
          maxLength={120}
          className="min-h-[44px] min-w-0 flex-1 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3.5 py-2 text-sm text-[var(--color-text)] placeholder:text-[var(--color-text-muted)]/85 transition-colors focus:border-[var(--color-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]/30"
        />

        <div className="flex shrink-0 items-center justify-between gap-2 xl:justify-end">
          {/* Estimate Stepper */}
          <div
            className="inline-flex min-h-[44px] items-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-1"
            aria-label="Tahmini Pomodoro sayısı"
          >
            <button
              type="button"
              onClick={() => setEstimate((prev) => Math.max(LIMITS.estimatedPomodoros.min, prev - 1))}
              aria-label="Tahmini Pomodoro azalt"
              className="inline-flex h-9 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
            >
              <Minus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
            <span className="font-mono-studio min-w-[2.25rem] text-center text-xs font-medium text-[var(--color-text)]">
              {estimate}p
            </span>
            <button
              type="button"
              onClick={() => setEstimate((prev) => Math.min(LIMITS.estimatedPomodoros.max, prev + 1))}
              aria-label="Tahmini Pomodoro artır"
              className="inline-flex h-9 w-8 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>

          <button
            type="submit"
            disabled={!title.trim()}
            className="inline-flex min-h-[44px] shrink-0 items-center justify-center rounded-xl bg-[var(--color-focus-solid)] px-4 py-2 text-sm font-semibold text-white transition-all hover:brightness-110 disabled:cursor-not-allowed disabled:opacity-40 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white"
          >
            Ekle
          </button>
        </div>
      </form>

      {/* Task Items */}
      <div className="studio-scroll mt-4 max-h-[340px] space-y-2 overflow-y-auto pr-0.5">
        {tasks.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-xl border border-dashed border-[var(--color-border)] bg-[var(--color-bg)]/40 px-4 py-8 text-center">
            <ListChecks
              className="mb-2.5 h-6 w-6 text-[var(--color-text-muted)]/60"
              aria-hidden="true"
            />
            <p className="text-sm font-medium text-[var(--color-text-muted)]">
              Bugün için henüz görev eklenmedi
            </p>
            <p className="mt-1 text-xs text-[var(--color-text-muted)]/75">
              İlk görevini ekleyip aktif oturuma bağlayabilirsin.
            </p>
          </div>
        ) : (
          <ul className="space-y-2">
            {tasks.map((task) => {
              const isActive = task.id === activeTaskId && !task.completed;
              return (
                <li
                  key={task.id}
                  className={`group flex items-center gap-2 rounded-xl border px-2.5 py-2 transition-all duration-200 ${
                    isActive
                      ? 'border-[var(--color-focus)]/70 bg-[var(--color-focus-soft)]'
                      : 'border-[var(--color-border)] bg-[var(--color-bg)]/70 hover:border-[var(--color-border-strong)]'
                  }`}
                >
                  {/* Completion Checkbox */}
                  <button
                    type="button"
                    role="checkbox"
                    aria-checked={task.completed}
                    aria-label={`"${task.title}" görevini ${task.completed ? 'tamamlanmadı işaretle' : 'tamamlandı işaretle'}`}
                    onClick={() => onToggleTask(task.id)}
                    className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
                  >
                    <span
                      className={`flex h-5 w-5 items-center justify-center rounded-md border transition-colors ${
                        task.completed
                          ? 'border-[var(--color-break)] bg-[var(--color-break)] text-[var(--color-break-on)]'
                          : 'border-[var(--color-border-strong)] bg-[var(--color-surface)] text-transparent'
                      }`}
                    >
                      <Check className="h-3.5 w-3.5 stroke-[2.75]" aria-hidden="true" />
                    </span>
                  </button>

                  {/* Selectable Task Body */}
                  <button
                    type="button"
                    disabled={task.completed}
                    onClick={() => onSetActiveTask(isActive ? null : task.id)}
                    className="flex min-w-0 flex-1 flex-col items-start py-1 text-left focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] disabled:cursor-default"
                  >
                    <div className="flex w-full items-center gap-2">
                      <span
                        className={`truncate text-sm font-medium transition-colors ${
                          task.completed
                            ? 'text-[var(--color-text-muted)] line-through opacity-65'
                            : 'text-[var(--color-text)]'
                        }`}
                      >
                        {task.title}
                      </span>
                      {isActive && (
                        <span className="font-mono-studio shrink-0 rounded bg-[var(--color-focus-solid)] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-white">
                          Aktif
                        </span>
                      )}
                    </div>
                  </button>

                  {/* Pomodoro Ratio + Quick Estimate Adjust */}
                  <div className="flex shrink-0 items-center gap-1">
                    {!task.completed && (
                      <button
                        type="button"
                        onClick={() => onAdjustEstimate(task.id, -1)}
                        disabled={task.estimatedPomodoros <= LIMITS.estimatedPomodoros.min}
                        aria-label={`"${task.title}" tahminini azalt`}
                        className="hidden h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] disabled:opacity-30 xl:inline-flex"
                      >
                        <Minus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}

                    <span className="font-mono-studio min-w-[2.5rem] rounded-md bg-[var(--color-surface)] px-1.5 py-1 text-center text-xs text-[var(--color-text-muted)]">
                      {task.completedPomodoros}/{task.estimatedPomodoros}
                    </span>

                    {!task.completed && (
                      <button
                        type="button"
                        onClick={() => onAdjustEstimate(task.id, 1)}
                        disabled={task.estimatedPomodoros >= LIMITS.estimatedPomodoros.max}
                        aria-label={`"${task.title}" tahminini artır`}
                        className="hidden h-7 w-7 items-center justify-center rounded-md text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-surface-elevated)] hover:text-[var(--color-text)] disabled:opacity-30 xl:inline-flex"
                      >
                        <Plus className="h-3 w-3" aria-hidden="true" />
                      </button>
                    )}

                    <button
                      type="button"
                      onClick={() => onDeleteTask(task.id)}
                      aria-label={`"${task.title}" görevini sil`}
                      className="inline-flex h-10 w-10 items-center justify-center rounded-lg text-[var(--color-text-muted)] transition-colors hover:bg-[var(--color-danger)]/15 hover:text-[var(--color-danger)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-danger)]"
                    >
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </button>
                  </div>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </section>
  );
}
