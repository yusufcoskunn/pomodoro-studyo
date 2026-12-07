import { useCallback, useEffect, useRef, useState } from 'react';
import { AmbientAudioEngine } from '../audio/ambientEngine';
import {
  type ChannelId,
  LIMITS,
  MIXER_PRESETS,
  type MixerState,
  type PresetId,
} from '../types/studio';
import { clampNumber } from '../utils/storage';

export function useAmbientMixer(initialMixer: MixerState) {
  const [mixer, setMixer] = useState<MixerState>(initialMixer);
  const [isAudioActive, setIsAudioActive] = useState(false);

  const engineRef = useRef<AmbientAudioEngine | null>(null);

  const mixerRef = useRef(mixer);
  mixerRef.current = mixer;

  const isAudioActiveRef = useRef(isAudioActive);
  isAudioActiveRef.current = isAudioActive;

  useEffect(() => {
    const engine = new AmbientAudioEngine();
    engineRef.current = engine;
    return () => {
      engine.dispose();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, []);

  useEffect(() => {
    engineRef.current?.applyMixerState(mixer, isAudioActive);
  }, [mixer, isAudioActive]);

  const ensureAudioUnlocked = useCallback((activateAmbient: boolean) => {
    const engine = engineRef.current;
    if (!engine) return;
    void engine.unlock().then((ok) => {
      if (!ok) return;
      if (activateAmbient) {
        setIsAudioActive(true);
        engine.applyMixerState(mixerRef.current, true);
      } else {
        engine.applyMixerState(mixerRef.current, isAudioActiveRef.current);
      }
    });
  }, []);

  const unlockAudio = useCallback(() => {
    ensureAudioUnlocked(false);
  }, [ensureAudioUnlocked]);

  const setMasterVolume = useCallback(
    (volume: number) => {
      const clamped = clampNumber(volume, LIMITS.volume.min, LIMITS.volume.max);
      setMixer((prev) => ({
        ...prev,
        masterVolume: clamped,
        muted: clamped > 0 ? false : prev.muted,
      }));
      ensureAudioUnlocked(true);
    },
    [ensureAudioUnlocked],
  );

  const toggleMasterMute = useCallback(() => {
    setMixer((prev) => {
      const nextMuted = !prev.muted;
      if (!nextMuted) {
        ensureAudioUnlocked(true);
      }
      return { ...prev, muted: nextMuted };
    });
  }, [ensureAudioUnlocked]);

  const setChannelVolume = useCallback(
    (channel: ChannelId, volume: number) => {
      const clamped = clampNumber(volume, LIMITS.volume.min, LIMITS.volume.max);
      setMixer((prev) => ({
        ...prev,
        muted: clamped > 0 ? false : prev.muted,
        activePreset: null,
        channels: {
          ...prev.channels,
          [channel]: {
            volume: clamped,
            enabled: clamped > 0,
          },
        },
      }));
      ensureAudioUnlocked(true);
    },
    [ensureAudioUnlocked],
  );

  const toggleChannel = useCallback(
    (channel: ChannelId) => {
      setMixer((prev) => {
        const current = prev.channels[channel];
        const nextEnabled = !current.enabled;
        const nextVolume = nextEnabled && current.volume === 0 ? 50 : current.volume;
        return {
          ...prev,
          muted: nextEnabled ? false : prev.muted,
          activePreset: null,
          channels: {
            ...prev.channels,
            [channel]: {
              volume: nextVolume,
              enabled: nextEnabled,
            },
          },
        };
      });
      ensureAudioUnlocked(true);
    },
    [ensureAudioUnlocked],
  );

  const applyPreset = useCallback(
    (presetId: PresetId) => {
      const preset = MIXER_PRESETS[presetId];
      setMixer((prev) => {
        if (prev.activePreset === presetId && isAudioActiveRef.current && !prev.muted) {
          // Clicking an already active playing preset silences channels cleanly
          return {
            ...prev,
            activePreset: null,
            channels: {
              rain: { ...prev.channels.rain, enabled: false },
              cafe: { ...prev.channels.cafe, enabled: false },
              whiteNoise: { ...prev.channels.whiteNoise, enabled: false },
            },
          };
        }
        return {
          ...prev,
          muted: false,
          activePreset: presetId,
          channels: {
            rain: { ...preset.channels.rain },
            cafe: { ...preset.channels.cafe },
            whiteNoise: { ...preset.channels.whiteNoise },
          },
        };
      });
      ensureAudioUnlocked(true);
    },
    [ensureAudioUnlocked],
  );

  const playChime = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    if (engine.isReady()) {
      engine.playCompletionChime();
    } else {
      void engine.unlock().then((ok) => {
        if (ok) engine.playCompletionChime();
      });
    }
  }, []);

  return {
    mixer,
    isAudioActive,
    setMasterVolume,
    toggleMasterMute,
    setChannelVolume,
    toggleChannel,
    applyPreset,
    unlockAudio,
    playChime,
  };
}
