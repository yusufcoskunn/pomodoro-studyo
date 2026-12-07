import { X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { LIMITS, type TimerSettings } from '../types/studio';
import { clampNumber } from '../utils/storage';

interface SettingsModalProps {
  isOpen: boolean;
  settings: TimerSettings;
  onChange: (next: TimerSettings) => void;
  onClose: () => void;
}

type NumericSettingKey =
  | 'focusMinutes'
  | 'shortBreakMinutes'
  | 'longBreakMinutes'
  | 'longBreakInterval';

type NumericDrafts = Record<NumericSettingKey, string>;

function settingsToDrafts(settings: TimerSettings): NumericDrafts {
  return {
    focusMinutes: String(settings.focusMinutes),
    shortBreakMinutes: String(settings.shortBreakMinutes),
    longBreakMinutes: String(settings.longBreakMinutes),
    longBreakInterval: String(settings.longBreakInterval),
  };
}

export function SettingsModal({ isOpen, settings, onChange, onClose }: SettingsModalProps) {
  const [drafts, setDrafts] = useState<NumericDrafts>(() => settingsToDrafts(settings));

  useEffect(() => {
    if (isOpen) {
      setDrafts(settingsToDrafts(settings));
    }
  }, [isOpen, settings]);

  if (!isOpen) return null;

  const handleDraftChange = (key: NumericSettingKey, rawValue: string) => {
    setDrafts((prev) => ({ ...prev, [key]: rawValue }));
    if (rawValue.trim() === '') return;

    const parsed = Number(rawValue);
    if (!Number.isFinite(parsed)) return;

    const { min, max } = LIMITS[key];
    if (parsed >= min && parsed <= max) {
      onChange({
        ...settings,
        [key]: Math.round(parsed),
      });
    }
  };

  const handleDraftBlur = (key: NumericSettingKey) => {
    const rawValue = drafts[key].trim();
    const { min, max } = LIMITS[key];
    const parsed = rawValue === '' ? settings[key] : Number(rawValue);
    const clamped = clampNumber(Number.isFinite(parsed) ? parsed : settings[key], min, max);

    setDrafts((prev) => ({ ...prev, [key]: String(clamped) }));
    if (clamped !== settings[key]) {
      onChange({
        ...settings,
        [key]: clamped,
      });
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="studio-settings-title"
        className="w-full max-w-md rounded-2xl border border-[var(--color-border-strong)] bg-[var(--color-surface)] p-6 shadow-2xl"
      >
        <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-4">
          <div>
            <h2
              id="studio-settings-title"
              className="text-base font-semibold text-[var(--color-text)]"
            >
              Stüdyo Ayarları
            </h2>
            <p className="mt-0.5 text-xs text-[var(--color-text-muted)]">
              Süreler ve oturum davranışı anında kaydedilir.
            </p>
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Ayarları kapat"
            className="inline-flex h-11 w-11 items-center justify-center rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] transition-colors hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </button>
        </div>

        {/* Durations Grid */}
        <div className="mt-5 grid grid-cols-2 gap-3.5">
          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <span>Odak (dk)</span>
            <input
              type="number"
              min={LIMITS.focusMinutes.min}
              max={LIMITS.focusMinutes.max}
              value={drafts.focusMinutes}
              onChange={(e) => handleDraftChange('focusMinutes', e.target.value)}
              onBlur={() => handleDraftBlur('focusMinutes')}
              className="font-mono-studio min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]/30"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <span>Kısa Mola (dk)</span>
            <input
              type="number"
              min={LIMITS.shortBreakMinutes.min}
              max={LIMITS.shortBreakMinutes.max}
              value={drafts.shortBreakMinutes}
              onChange={(e) => handleDraftChange('shortBreakMinutes', e.target.value)}
              onBlur={() => handleDraftBlur('shortBreakMinutes')}
              className="font-mono-studio min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]/30"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <span>Uzun Mola (dk)</span>
            <input
              type="number"
              min={LIMITS.longBreakMinutes.min}
              max={LIMITS.longBreakMinutes.max}
              value={drafts.longBreakMinutes}
              onChange={(e) => handleDraftChange('longBreakMinutes', e.target.value)}
              onBlur={() => handleDraftBlur('longBreakMinutes')}
              className="font-mono-studio min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]/30"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-xs font-medium text-[var(--color-text-muted)]">
            <span>Uzun Mola Aralığı</span>
            <input
              type="number"
              min={LIMITS.longBreakInterval.min}
              max={LIMITS.longBreakInterval.max}
              value={drafts.longBreakInterval}
              onChange={(e) => handleDraftChange('longBreakInterval', e.target.value)}
              onBlur={() => handleDraftBlur('longBreakInterval')}
              className="font-mono-studio min-h-[44px] rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)] px-3 py-2 text-sm text-[var(--color-text)] focus:border-[var(--color-focus)] focus:outline-none focus:ring-2 focus:ring-[var(--color-focus)]/30"
            />
          </label>
        </div>

        {/* Toggle Switches */}
        <div className="mt-5 space-y-3 border-t border-[var(--color-border)] pt-5">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">
                Sonraki faza otomatik geç
              </p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Oturum bitince mola veya yeni odak otomatik başlar.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.autoStartNext}
              aria-label="Sonraki faza otomatik geç"
              onClick={() => onChange({ ...settings, autoStartNext: !settings.autoStartNext })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
                settings.autoStartNext
                  ? 'border-[var(--color-focus)] bg-[var(--color-focus-solid)]'
                  : 'border-[var(--color-border-strong)] bg-[var(--color-bg)]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                  settings.autoStartNext ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="text-sm font-medium text-[var(--color-text)]">Bitiş zili</p>
              <p className="text-xs text-[var(--color-text-muted)]">
                Ortam sesinden bağımsız yumuşak stüdyo zili çalar.
              </p>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={settings.soundEnabled}
              aria-label="Bitiş zili"
              onClick={() => onChange({ ...settings, soundEnabled: !settings.soundEnabled })}
              className={`relative inline-flex h-7 w-12 shrink-0 items-center rounded-full border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
                settings.soundEnabled
                  ? 'border-[var(--color-focus)] bg-[var(--color-focus-solid)]'
                  : 'border-[var(--color-border-strong)] bg-[var(--color-bg)]'
              }`}
            >
              <span
                className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform duration-200 ${
                  settings.soundEnabled ? 'translate-x-5' : 'translate-x-1'
                }`}
              />
            </button>
          </div>
        </div>

        <div className="mt-6 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="inline-flex min-h-[44px] items-center justify-center rounded-xl bg-[var(--color-surface-elevated)] px-5 py-2 text-sm font-medium text-[var(--color-text)] transition-colors hover:bg-[var(--color-border-strong)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)]"
          >
            Tamam
          </button>
        </div>
      </div>
    </div>
  );
}
