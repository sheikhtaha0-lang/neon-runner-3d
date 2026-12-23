import { afterEach, describe, expect, it, vi } from 'vitest';
import { SoundEffects } from '../../src/io/audio';

function createMockAudioContext(initialState: AudioContextState = 'running') {
  const startedOscillators: Array<{ type: OscillatorType }> = [];
  const startedNoise: number[] = [];

  const mockParam = () => ({
    setValueAtTime: vi.fn(),
    linearRampToValueAtTime: vi.fn(),
    exponentialRampToValueAtTime: vi.fn(),
    setTargetAtTime: vi.fn(),
  });

  const ctx = {
    state: initialState,
    currentTime: 0,
    sampleRate: 44100,
    destination: {},
    resume: vi.fn(async () => {
      ctx.state = 'running';
    }),
    close: vi.fn(async () => {
      ctx.state = 'closed';
    }),
    createGain: vi.fn(() => ({
      gain: mockParam(),
      connect: vi.fn(),
    })),
    createDynamicsCompressor: vi.fn(() => ({
      connect: vi.fn(),
    })),
    createBiquadFilter: vi.fn(() => ({
      type: 'lowpass',
      frequency: mockParam(),
      Q: mockParam(),
      connect: vi.fn(),
    })),
    createBuffer: vi.fn((_channels: number, length: number) => ({
      getChannelData: () => new Float32Array(length),
    })),
    createBufferSource: vi.fn(() => ({
      buffer: null,
      connect: vi.fn(),
      start: vi.fn(() => {
        startedNoise.push(1);
      }),
      stop: vi.fn(),
    })),
    createOscillator: vi.fn(() => {
      const osc = {
        type: 'sine' as OscillatorType,
        frequency: mockParam(),
        connect: vi.fn(),
        start: vi.fn(() => {
          startedOscillators.push({ type: osc.type });
        }),
        stop: vi.fn(),
      };
      return osc;
    }),
  };

  return { ctx, startedOscillators, startedNoise };
}

describe('SoundEffects', () => {
  afterEach(() => {
    vi.unstubAllGlobals();
  });

  it('is a safe no-op in headless Node without window', () => {
    const sfx = new SoundEffects();
    expect(() => {
      sfx.unlock();
      sfx.setPlaying(true);
      sfx.playEvents(['start', 'jump', 'orb', 'crash']);
      sfx.setMuted(true);
      sfx.dispose();
    }).not.toThrow();
  });

  it('waits for suspended AudioContext.resume() before scheduling tones', async () => {
    const { ctx, startedOscillators } = createMockAudioContext('suspended');
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => ctx),
      setInterval: vi.fn(() => 1),
      clearInterval: vi.fn(),
    });

    const sfx = new SoundEffects();
    sfx.playEvents(['jump']);

    expect(ctx.resume).toHaveBeenCalledTimes(1);
    expect(startedOscillators.length).toBe(0);

    await vi.waitFor(() => {
      expect(startedOscillators.length).toBe(1);
    });
  });

  it('plays Arabian D Hijaz Oud, bass, and Maqsum darbuka steps during active play', () => {
    const { ctx, startedOscillators, startedNoise } = createMockAudioContext('running');
    const setIntervalMock = vi.fn((_fn: () => void) => 77);
    const clearInterval = vi.fn();

    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => ctx),
      setInterval: setIntervalMock,
      clearInterval,
    });

    const sfx = new SoundEffects();
    sfx.unlock();
    sfx.setPlaying(true);

    const tickFn = setIntervalMock.mock.calls[0]?.[0];
    expect(tickFn).toBeTypeOf('function');

    // Advance through one 16-step bar (Dum, Tek, Ka, Oud pluck, Bass pulse)
    for (let i = 0; i < 16; i++) {
      tickFn();
    }

    expect(startedOscillators.length).toBeGreaterThan(10);
    expect(startedNoise.length).toBeGreaterThan(4);

    sfx.setPlaying(false);
    expect(clearInterval).toHaveBeenCalledWith(77);
    sfx.dispose();
  });

  it('suppresses all playback when muted', () => {
    const { ctx, startedOscillators } = createMockAudioContext('running');
    const clearInterval = vi.fn();
    vi.stubGlobal('window', {
      AudioContext: vi.fn(() => ctx),
      setInterval: vi.fn(() => 42),
      clearInterval,
    });

    const sfx = new SoundEffects();
    sfx.setPlaying(true);
    sfx.setMuted(true);
    sfx.playEvents(['start', 'jump', 'orb', 'crash']);

    expect(startedOscillators.length).toBe(0);
    expect(clearInterval).toHaveBeenCalledWith(42);
    sfx.dispose();
  });
});
