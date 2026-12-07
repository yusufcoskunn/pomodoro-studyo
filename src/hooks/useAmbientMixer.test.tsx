import { StrictMode } from 'react';
import { act, renderHook } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { DEFAULT_MIXER_STATE } from '../types/studio';
import { useAmbientMixer } from './useAmbientMixer';

function installMockWindowAudioContext() {
  const createdContexts: Array<{ closed: boolean; resumed: boolean }> = [];

  class FakeAudioContext {
    state: AudioContextState = 'suspended';
    currentTime = 0;
    sampleRate = 44100;
    destination = {};
    private record: { closed: boolean; resumed: boolean };

    constructor() {
      this.record = { closed: false, resumed: false };
      createdContexts.push(this.record);
    }

    async resume() {
      this.state = 'running';
      this.record.resumed = true;
    }

    async close() {
      this.record.closed = true;
    }

    createGain() {
      return {
        gain: {
          value: 0,
          setValueAtTime: vi.fn(),
          linearRampToValueAtTime: vi.fn(),
          exponentialRampToValueAtTime: vi.fn(),
          cancelScheduledValues: vi.fn(),
        },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createBiquadFilter() {
      return {
        type: 'lowpass',
        frequency: { value: 1000, setValueAtTime: vi.fn() },
        Q: { value: 1 },
        connect: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createOscillator() {
      return {
        type: 'sine',
        frequency: { value: 440, setValueAtTime: vi.fn() },
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createBufferSource() {
      return {
        buffer: null,
        loop: false,
        connect: vi.fn(),
        start: vi.fn(),
        stop: vi.fn(),
        disconnect: vi.fn(),
      };
    }

    createBuffer(channels: number, length: number) {
      return {
        numberOfChannels: channels,
        length,
        getChannelData: () => new Float32Array(length),
      };
    }
  }

  Object.defineProperty(window, 'AudioContext', {
    value: FakeAudioContext,
    configurable: true,
    writable: true,
  });

  return createdContexts;
}

describe('useAmbientMixer under React StrictMode', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('activates audio cleanly after StrictMode double-mount instead of staying disposed', async () => {
    const contexts = installMockWindowAudioContext();

    const { result, unmount } = renderHook(() => useAmbientMixer(DEFAULT_MIXER_STATE), {
      wrapper: StrictMode,
    });

    await act(async () => {
      result.current.applyPreset('rainyNight');
      await Promise.resolve();
    });

    expect(result.current.isAudioActive).toBe(true);
    expect(contexts.length).toBeGreaterThanOrEqual(1);
    expect(contexts[contexts.length - 1].resumed).toBe(true);
    expect(contexts[contexts.length - 1].closed).toBe(false);

    unmount();
    expect(contexts[contexts.length - 1].closed).toBe(true);
  });
});
