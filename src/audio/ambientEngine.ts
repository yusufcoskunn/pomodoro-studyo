import type { ChannelId, MixerState } from '../types/studio';

type AudioContextFactory = () => AudioContext | null;

const RAMP_SECONDS = 0.08;

const CHANNEL_BASE_GAIN: Record<ChannelId, number> = {
  rain: 0.42,
  cafe: 0.48,
  whiteNoise: 0.24,
};

function defaultAudioContextFactory(): AudioContext | null {
  if (typeof window === 'undefined') return null;
  const Ctor =
    window.AudioContext ||
    (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
  if (!Ctor) return null;
  try {
    return new Ctor();
  } catch {
    return null;
  }
}

function createNoiseBuffer(
  ctx: AudioContext,
  type: 'white' | 'pink' | 'brown',
  durationSeconds: number,
): AudioBuffer {
  const sampleRate = ctx.sampleRate || 44100;
  const length = Math.max(1, Math.floor(sampleRate * durationSeconds));
  const buffer = ctx.createBuffer(2, length, sampleRate);

  for (let ch = 0; ch < buffer.numberOfChannels; ch += 1) {
    const data = buffer.getChannelData(ch);
    let b0 = 0;
    let b1 = 0;
    let b2 = 0;
    let b3 = 0;
    let b4 = 0;
    let b5 = 0;
    let b6 = 0;
    let lastOut = 0;

    for (let i = 0; i < length; i += 1) {
      const white = Math.random() * 2 - 1;
      if (type === 'white') {
        data[i] = white * 0.65;
      } else if (type === 'pink') {
        b0 = 0.99886 * b0 + white * 0.0555179;
        b1 = 0.99332 * b1 + white * 0.0750759;
        b2 = 0.969 * b2 + white * 0.153852;
        b3 = 0.8665 * b3 + white * 0.3104856;
        b4 = 0.55 * b4 + white * 0.5329522;
        b5 = -0.7616 * b5 - white * 0.016898;
        data[i] = (b0 + b1 + b2 + b3 + b4 + b5 + b6 + white * 0.5362) * 0.09;
        b6 = white * 0.115926;
      } else {
        lastOut = (lastOut + 0.02 * white) / 1.02;
        data[i] = lastOut * 3.1;
      }
    }
  }

  return buffer;
}

function rampParam(param: AudioParam, target: number, now: number, seconds: number = RAMP_SECONDS) {
  if (typeof param.cancelScheduledValues === 'function') {
    param.cancelScheduledValues(now);
  }
  param.setValueAtTime(param.value, now);
  param.linearRampToValueAtTime(target, now + seconds);
}

export class AmbientAudioEngine {
  private readonly createContext: AudioContextFactory;
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private chimeGain: GainNode | null = null;
  private channelGains: Partial<Record<ChannelId, GainNode>> = {};
  private stoppables: Array<{ stop: () => void; disconnect: () => void }> = [];
  private disposed = false;

  constructor(createContext: AudioContextFactory = defaultAudioContextFactory) {
    this.createContext = createContext;
  }

  isReady(): boolean {
    return this.ctx !== null && !this.disposed;
  }

  async unlock(): Promise<boolean> {
    if (this.disposed) return false;

    if (!this.ctx) {
      const ctx = this.createContext();
      if (!ctx) return false;
      this.ctx = ctx;
      this.buildGraph(ctx);
    }

    if (this.ctx.state === 'suspended' && typeof this.ctx.resume === 'function') {
      try {
        await this.ctx.resume();
      } catch {
        return false;
      }
    }

    return true;
  }

  private buildGraph(ctx: AudioContext): void {
    const masterGain = ctx.createGain();
    masterGain.gain.value = 0;
    masterGain.connect(ctx.destination);
    this.masterGain = masterGain;

    // Independent completion chime output branch (unaffected by ambient master mute/volume)
    const chimeGain = ctx.createGain();
    chimeGain.gain.value = 0.25;
    chimeGain.connect(ctx.destination);
    this.chimeGain = chimeGain;

    this.channelGains = {
      rain: this.buildRainChannel(ctx, masterGain),
      cafe: this.buildCafeChannel(ctx, masterGain),
      whiteNoise: this.buildWhiteNoiseChannel(ctx, masterGain),
    };
  }

  private buildRainChannel(ctx: AudioContext, target: GainNode): GainNode {
    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;
    channelGain.connect(target);

    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 'pink', 4);
    source.loop = true;

    const highpass = ctx.createBiquadFilter();
    highpass.type = 'highpass';
    highpass.frequency.value = 260;

    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 3400;
    lowpass.Q.value = 0.6;

    // Gentle LFO breathing on rain filter frequency
    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.14;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 420;
    lfo.connect(lfoDepth);
    lfoDepth.connect(lowpass.frequency as unknown as AudioNode);

    source.connect(highpass);
    highpass.connect(lowpass);
    lowpass.connect(channelGain);

    source.start();
    lfo.start();
    this.stoppables.push(source, lfo);

    return channelGain;
  }

  private buildCafeChannel(ctx: AudioContext, target: GainNode): GainNode {
    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;
    channelGain.connect(target);

    // Warm room bed (brown noise)
    const roomSource = ctx.createBufferSource();
    roomSource.buffer = createNoiseBuffer(ctx, 'brown', 4);
    roomSource.loop = true;

    const roomFilter = ctx.createBiquadFilter();
    roomFilter.type = 'lowpass';
    roomFilter.frequency.value = 520;

    const roomGain = ctx.createGain();
    roomGain.gain.value = 0.72;

    roomSource.connect(roomFilter);
    roomFilter.connect(roomGain);
    roomGain.connect(channelGain);

    // Soft distant murmur mid-band layer
    const murmurSource = ctx.createBufferSource();
    murmurSource.buffer = createNoiseBuffer(ctx, 'pink', 4);
    murmurSource.loop = true;

    const murmurBand = ctx.createBiquadFilter();
    murmurBand.type = 'bandpass';
    murmurBand.frequency.value = 680;
    murmurBand.Q.value = 1.6;

    const murmurGain = ctx.createGain();
    murmurGain.gain.value = 0.32;

    const lfo = ctx.createOscillator();
    lfo.type = 'sine';
    lfo.frequency.value = 0.22;
    const lfoDepth = ctx.createGain();
    lfoDepth.gain.value = 0.1;
    lfo.connect(lfoDepth);
    lfoDepth.connect(murmurGain.gain as unknown as AudioNode);

    murmurSource.connect(murmurBand);
    murmurBand.connect(murmurGain);
    murmurGain.connect(channelGain);

    roomSource.start();
    murmurSource.start();
    lfo.start();
    this.stoppables.push(roomSource, murmurSource, lfo);

    return channelGain;
  }

  private buildWhiteNoiseChannel(ctx: AudioContext, target: GainNode): GainNode {
    const channelGain = ctx.createGain();
    channelGain.gain.value = 0;
    channelGain.connect(target);

    const source = ctx.createBufferSource();
    source.buffer = createNoiseBuffer(ctx, 'white', 4);
    source.loop = true;

    // Gentle high-cut at 7.5kHz to avoid ear fatigue during long sessions
    const lowpass = ctx.createBiquadFilter();
    lowpass.type = 'lowpass';
    lowpass.frequency.value = 7500;
    lowpass.Q.value = 0.5;

    source.connect(lowpass);
    lowpass.connect(channelGain);
    source.start();
    this.stoppables.push(source);

    return channelGain;
  }

  applyMixerState(mixer: MixerState, shouldPlay: boolean): void {
    if (!this.ctx || !this.masterGain || this.disposed) return;

    const now = this.ctx.currentTime;
    const masterTarget =
      shouldPlay && !mixer.muted ? Math.max(0, Math.min(1, mixer.masterVolume / 100)) : 0;

    rampParam(this.masterGain.gain, masterTarget, now);

    (['rain', 'cafe', 'whiteNoise'] as ChannelId[]).forEach((channelId) => {
      const gainNode = this.channelGains[channelId];
      if (!gainNode) return;
      const ch = mixer.channels[channelId];
      const normalized = ch.enabled ? Math.max(0, Math.min(1, ch.volume / 100)) : 0;
      const target = normalized * CHANNEL_BASE_GAIN[channelId];
      rampParam(gainNode.gain, target, now);
    });
  }

  playCompletionChime(): void {
    if (!this.ctx || !this.chimeGain || this.disposed) return;

    const now = this.ctx.currentTime;
    const notes = [
      { freq: 523.25, delay: 0, duration: 0.75 }, // C5
      { freq: 659.25, delay: 0.16, duration: 0.95 }, // E5
    ];

    for (const note of notes) {
      const osc = this.ctx.createOscillator();
      const env = this.ctx.createGain();

      osc.type = 'sine';
      osc.frequency.setValueAtTime(note.freq, now + note.delay);

      env.gain.setValueAtTime(0.0001, now + note.delay);
      env.gain.linearRampToValueAtTime(0.6, now + note.delay + 0.025);
      env.gain.exponentialRampToValueAtTime(0.0001, now + note.delay + note.duration);

      osc.connect(env);
      env.connect(this.chimeGain);

      osc.start(now + note.delay);
      osc.stop(now + note.delay + note.duration + 0.05);
    }
  }

  dispose(): void {
    if (this.disposed) return;
    this.disposed = true;

    for (const node of this.stoppables) {
      try {
        node.stop();
      } catch {
        // Ignore already stopped sources
      }
      try {
        node.disconnect();
      } catch {
        // Ignore already disconnected nodes
      }
    }
    this.stoppables = [];

    if (this.ctx && typeof this.ctx.close === 'function') {
      void this.ctx.close().catch(() => undefined);
    }
    this.ctx = null;
    this.masterGain = null;
    this.chimeGain = null;
    this.channelGains = {};
  }
}
