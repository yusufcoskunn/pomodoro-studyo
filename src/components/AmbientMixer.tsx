import { CloudRain, Coffee, Volume2, VolumeX, Waves } from 'lucide-react';
import type { CSSProperties } from 'react';
import {
  MIXER_PRESETS,
  type ChannelId,
  type MixerState,
  type PresetId,
} from '../types/studio';

interface AmbientMixerProps {
  mixer: MixerState;
  isAudioActive: boolean;
  onSetMasterVolume: (volume: number) => void;
  onToggleMasterMute: () => void;
  onSetChannelVolume: (channel: ChannelId, volume: number) => void;
  onToggleChannel: (channel: ChannelId) => void;
  onApplyPreset: (presetId: PresetId) => void;
}

const CHANNEL_ROWS: Array<{
  id: ChannelId;
  label: string;
  accent: string;
  icon: typeof CloudRain;
}> = [
  { id: 'rain', label: 'Yağmur', accent: 'var(--color-long-break)', icon: CloudRain },
  { id: 'cafe', label: 'Kafe', accent: 'var(--color-focus)', icon: Coffee },
  { id: 'whiteNoise', label: 'Beyaz Gürültü', accent: 'var(--color-break)', icon: Waves },
];

const PRESET_LIST: Array<{ id: PresetId; icon: typeof CloudRain }> = [
  { id: 'rainyNight', icon: CloudRain },
  { id: 'cafeCorner', icon: Coffee },
  { id: 'deepFocus', icon: Waves },
];

export function AmbientMixer({
  mixer,
  isAudioActive,
  onSetMasterVolume,
  onToggleMasterMute,
  onSetChannelVolume,
  onToggleChannel,
  onApplyPreset,
}: AmbientMixerProps) {
  const anyEnabled = Object.values(mixer.channels).some((ch) => ch.enabled && ch.volume > 0);
  const statusLabel = mixer.muted
    ? 'Sessiz'
    : isAudioActive && anyEnabled
      ? 'Çalıyor'
      : 'Hazır';

  return (
    <section
      aria-label="Ortam Sesi Mikseri"
      className="rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface)] p-5 shadow-[0_14px_36px_-24px_rgba(0,0,0,0.85)]"
    >
      {/* Mixer Header + Master Control */}
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--color-border)] pb-4">
        <div className="flex items-center gap-2.5">
          <h2 className="font-mono-studio text-xs font-semibold uppercase tracking-[0.14em] text-[var(--color-text)]">
            Ortam Mikseri
          </h2>
          <span
            className="font-mono-studio inline-flex items-center gap-1.5 rounded-full px-2 py-0.5 text-[10px] uppercase tracking-wider"
            style={{
              backgroundColor:
                statusLabel === 'Çalıyor' ? 'var(--color-break-soft)' : 'var(--color-bg)',
              color:
                statusLabel === 'Çalıyor' ? 'var(--color-break)' : 'var(--color-text-muted)',
            }}
          >
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{
                backgroundColor:
                  statusLabel === 'Çalıyor'
                    ? 'var(--color-break)'
                    : 'var(--color-border-strong)',
              }}
              aria-hidden="true"
            />
            {statusLabel}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleMasterMute}
            aria-label={mixer.muted ? 'Ana sesi aç' : 'Ana sesi kapat'}
            aria-pressed={mixer.muted}
            title="Ana ses aç/kapat (M)"
            className={`inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
              mixer.muted
                ? 'border-[var(--color-danger)]/50 bg-[var(--color-danger)]/10 text-[var(--color-danger)]'
                : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text)] hover:border-[var(--color-border-strong)]'
            }`}
          >
            {mixer.muted ? (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <div className="flex w-24 items-center gap-2 sm:w-28">
            <input
              type="range"
              min={0}
              max={100}
              value={mixer.muted ? 0 : mixer.masterVolume}
              onChange={(e) => onSetMasterVolume(Number(e.target.value))}
              aria-label="Ana ses seviyesi"
              style={
                {
                  '--slider-pct': `${mixer.muted ? 0 : mixer.masterVolume}%`,
                  '--slider-accent': 'var(--color-text)',
                } as CSSProperties
              }
              className="studio-slider w-full"
            />
          </div>
        </div>
      </div>

      {/* Scene Presets */}
      <div className="mt-4 grid grid-cols-3 gap-2">
        {PRESET_LIST.map(({ id, icon: Icon }) => {
          const preset = MIXER_PRESETS[id];
          const isSelected = mixer.activePreset === id && isAudioActive && !mixer.muted;
          return (
            <button
              key={id}
              type="button"
              onClick={() => onApplyPreset(id)}
              aria-pressed={isSelected}
              title={preset.description}
              className={`flex min-h-[44px] flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-[11px] font-medium leading-tight transition-all duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] xl:flex-row xl:gap-1.5 xl:py-2 xl:text-xs ${
                isSelected
                  ? 'border-[var(--color-focus)] bg-[var(--color-focus-soft)] text-[var(--color-text)]'
                  : 'border-[var(--color-border)] bg-[var(--color-bg)] text-[var(--color-text-muted)] hover:border-[var(--color-border-strong)] hover:text-[var(--color-text)]'
              }`}
            >
              <Icon className="h-3.5 w-3.5 shrink-0" aria-hidden="true" />
              <span className="text-center">{preset.label}</span>
            </button>
          );
        })}
      </div>

      {/* Tactile Channel Faders */}
      <div className="mt-4 space-y-3">
        {CHANNEL_ROWS.map(({ id, label, accent, icon: Icon }) => {
          const ch = mixer.channels[id];
          const isAudible = isAudioActive && !mixer.muted && ch.enabled && ch.volume > 0;
          const displayPercent = ch.enabled ? ch.volume : 0;

          return (
            <div
              key={id}
              className="flex items-center gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-bg)]/70 px-3 py-2"
            >
              <button
                type="button"
                onClick={() => onToggleChannel(id)}
                aria-pressed={ch.enabled}
                aria-label={`${label} sesini ${ch.enabled ? 'kapat' : 'aç'}`}
                className={`relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border transition-colors duration-200 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[var(--color-focus)] ${
                  ch.enabled
                    ? 'border-[var(--color-border-strong)] bg-[var(--color-surface-elevated)] text-[var(--color-text)]'
                    : 'border-transparent bg-[var(--color-surface)] text-[var(--color-text-muted)] hover:text-[var(--color-text)]'
                }`}
              >
                <Icon className="h-4 w-4" aria-hidden="true" />
                <span
                  aria-hidden="true"
                  className="absolute right-1.5 top-1.5 h-1.5 w-1.5 rounded-full transition-all duration-200"
                  style={{
                    backgroundColor: isAudible ? accent : 'var(--color-border-strong)',
                    boxShadow: isAudible ? `0 0 8px ${accent}` : 'none',
                  }}
                />
              </button>

              <div className="flex min-w-0 flex-1 flex-col">
                <div className="flex items-center justify-between gap-2">
                  <span className="truncate text-sm font-medium text-[var(--color-text)]">
                    {label}
                  </span>
                  <span className="font-mono-studio text-xs text-[var(--color-text-muted)]">
                    {displayPercent}%
                  </span>
                </div>

                <input
                  type="range"
                  min={0}
                  max={100}
                  value={displayPercent}
                  onChange={(e) => onSetChannelVolume(id, Number(e.target.value))}
                  aria-label={`${label} ses seviyesi`}
                  style={
                    {
                      '--slider-pct': `${displayPercent}%`,
                      '--slider-accent': ch.enabled ? accent : 'var(--color-border-strong)',
                    } as CSSProperties
                  }
                  className="studio-slider w-full"
                />
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
