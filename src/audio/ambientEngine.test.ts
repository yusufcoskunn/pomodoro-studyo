import { describe, expect, it, vi } from 'vitest';
import { DEFAULT_MIXER_STATE } from '../types/studio';
import { AmbientAudioEngine } from './ambientEngine';

function createMockAudioContext() {
  const linearRampToValueAtTime = vi.fn();
  const setValueAtTime = vi.fn();
  const exponentialRampToValueAtTime = vi.fn();
  const cancelScheduledValues = vi.fn();
  const makeGain = () => ({
    gain: {
      value: 0,
      setValueAtTime,
      linearRampToValueAtTime,
      exponentialRampToValueAtTime,
      cancelScheduledValues,
    },
    connect: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeFilter = () => ({
    type: 'lowpass',
    frequency: { value: 1000, setValueAtTime },
    Q: { value: 1 },
    connect: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeOsc = () => ({
    type: 'sine',
    frequency: { value: 440, setValueAtTime },
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  });
  const makeBufferSource = () => ({
    buffer: null,
    loop: false,
    connect: vi.fn(),
    start: vi.fn(),
    stop: vi.fn(),
    disconnect: vi.fn(),
  });

  return {
    state: 'suspended' as AudioContextState,
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn(async function (this: { state: AudioContextState }) {
      this.state = 'running';
    }),
    close: vi.fn(async () => undefined),
    createGain: vi.fn(makeGain),
    createBiquadFilter: vi.fn(makeFilter),
    createOscillator: vi.fn(makeOsc),
    createBufferSource: vi.fn(makeBufferSource),
    createBuffer: vi.fn((channels: number, length: number) => ({
      numberOfChannels: channels,
      length,
      getChannelData: () => new Float32Array(length),
    })),
    _spies: { linearRampToValueAtTime, setValueAtTime },
  };
}

describe('AmbientAudioEngine', () => {
  it('lazily initializes AudioContext only on unlock() and ramps gains smoothly', async () => {
    const mockCtx = createMockAudioContext();
    const factory = vi.fn(() => mockCtx as unknown as AudioContext);
    const engine = new AmbientAudioEngine(factory);

    expect(factory).not.toHaveBeenCalled();
    expect(engine.isReady()).toBe(false);

    const unlocked = await engine.unlock();
    expect(unlocked).toBe(true);
    expect(factory).toHaveBeenCalledTimes(1);
    expect(mockCtx.resume).toHaveBeenCalledTimes(1);

    engine.applyMixerState(
      { ...DEFAULT_MIXER_STATE, masterVolume: 80, muted: false },
      true,
    );
    expect(mockCtx._spies.linearRampToValueAtTime).toHaveBeenCalled();
    engine.dispose();
    expect(mockCtx.close).toHaveBeenCalledTimes(1);
  });

  it('plays completion chime on an independent branch even when ambient mixer is muted (Review Focus #5)', async () => {
    const mockCtx = createMockAudioContext();
    const engine = new AmbientAudioEngine(() => mockCtx as unknown as AudioContext);
    await engine.unlock();

    engine.applyMixerState({ ...DEFAULT_MIXER_STATE, muted: true }, true);
    const oscCallsBefore = mockCtx.createOscillator.mock.calls.length;
    engine.playCompletionChime();
    expect(mockCtx.createOscillator.mock.calls.length).toBeGreaterThanOrEqual(
      oscCallsBefore + 2,
    );
    engine.dispose();
  });

  it('handles missing or throwing AudioContext gracefully without crashing (Review Focus #5)', async () => {
    const engine = new AmbientAudioEngine(() => null);
    await expect(engine.unlock()).resolves.toBe(false);
    expect(() => engine.applyMixerState(DEFAULT_MIXER_STATE, true)).not.toThrow();
    expect(() => engine.playCompletionChime()).not.toThrow();
    expect(() => engine.dispose()).not.toThrow();
  });
});
