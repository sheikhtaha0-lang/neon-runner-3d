import type { GameEvent } from '../core/types';

// D Hijaz (Phrygian Dominant) scale frequencies in Hz
const D4 = 293.66;
const EB4 = 311.13;
const FS4 = 369.99;
const G4 = 392.0;
const A4 = 440.0;
const BB4 = 466.16;
const C5 = 523.25;
const D5 = 587.33;

const D2 = 73.42;
const EB2 = 77.78;

const STEP_MS = 118; // ~127 BPM 16th-note grid
const TOTAL_STEPS = 64;

// 64-step (4-bar) Oud plucked melody in D Hijaz
const OUD_MELODY: Readonly<Record<number, number>> = {
  // Bar 1
  0: D4,
  2: FS4,
  3: G4,
  4: A4,
  6: BB4,
  8: A4,
  10: G4,
  11: FS4,
  12: EB4,
  14: D4,
  // Bar 2
  16: D4,
  18: FS4,
  20: A4,
  22: C5,
  24: BB4,
  26: A4,
  27: G4,
  28: FS4,
  30: EB4,
  31: D4,
  // Bar 3
  32: A4,
  34: BB4,
  35: C5,
  36: D5,
  38: C5,
  40: BB4,
  42: A4,
  43: G4,
  44: FS4,
  46: G4,
  // Bar 4 (Phrygian tension -> resolves to D4 on step 0)
  48: A4,
  50: G4,
  52: FS4,
  54: EB4,
  56: FS4,
  58: EB4,
  60: D4,
  62: EB4,
};

// Maqsum darbuka 16-step rhythm
const DUM_STEPS = new Set([0, 2, 8]);
const TEK_STEPS = new Set([4, 6, 12, 14]);
const KA_STEPS = new Set([3, 7, 11, 15]);

// Bass drone/pulse steps across the 64-step phrase
const BASS_STEPS: Readonly<Record<number, number>> = {
  0: D2,
  2: D2,
  8: D2,
  16: D2,
  18: D2,
  24: D2,
  32: D2,
  34: D2,
  40: D2,
  48: D2,
  54: EB2,
  56: EB2,
  58: EB2,
};

export class SoundEffects {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private noiseBuffer: AudioBuffer | null = null;
  private muted = false;
  private playing = false;
  private musicTimer: number | null = null;
  private musicStep = 0;

  setMuted(muted: boolean): void {
    this.muted = muted;
    if (this.masterGain && this.ctx) {
      this.masterGain.gain.setTargetAtTime(muted ? 0 : 0.6, this.ctx.currentTime, 0.015);
    }
    if (muted) {
      this.stopMusicLoop();
    } else if (this.playing) {
      this.startMusicLoop();
    }
  }

  setPlaying(playing: boolean): void {
    if (this.playing === playing) {
      return;
    }
    this.playing = playing;
    if (playing) {
      this.musicStep = 0;
      if (!this.muted) {
        this.startMusicLoop();
      }
    } else {
      this.stopMusicLoop();
    }
  }

  unlock(): void {
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      void ctx.resume().catch(() => {});
    }
  }

  playEvents(events: readonly GameEvent[]): void {
    if (this.muted || events.length === 0) {
      return;
    }
    const ctx = this.ensureContext();
    if (!ctx) {
      return;
    }
    if (ctx.state === 'suspended') {
      void ctx
        .resume()
        .then(() => {
          if (!this.muted) {
            this.dispatchEvents(ctx, events);
          }
        })
        .catch(() => {});
      return;
    }
    this.dispatchEvents(ctx, events);
  }

  dispose(): void {
    this.stopMusicLoop();
    if (this.ctx) {
      void this.ctx.close().catch(() => {});
      this.ctx = null;
      this.masterGain = null;
      this.noiseBuffer = null;
    }
  }

  private dispatchEvents(ctx: AudioContext, events: readonly GameEvent[]): void {
    for (const ev of events) {
      switch (ev) {
        case 'start':
          this.musicStep = 0;
          // D Hijaz start arpeggio: D5 -> F#5 -> A5
          this.playTone(ctx, 'triangle', 587.33, 587.33, 0.09, 0.28, 0);
          this.playTone(ctx, 'triangle', 739.99, 739.99, 0.09, 0.28, 0.07);
          this.playTone(ctx, 'triangle', 880.0, 880.0, 0.14, 0.28, 0.14);
          break;
        case 'lane':
          this.playTone(ctx, 'triangle', 440, 660, 0.09, 0.24);
          break;
        case 'jump':
          this.playTone(ctx, 'sine', 293.66, 739.99, 0.18, 0.3);
          break;
        case 'slide':
          this.playTone(ctx, 'sawtooth', 340, 90, 0.18, 0.24);
          break;
        case 'orb':
          // D Hijaz pickup chime: A5 -> D6
          this.playTone(ctx, 'sine', 880.0, 880.0, 0.08, 0.3, 0);
          this.playTone(ctx, 'sine', 1174.66, 1174.66, 0.14, 0.3, 0.06);
          break;
        case 'crash':
          this.playTone(ctx, 'sawtooth', 150, 36, 0.4, 0.42);
          this.playFilteredNoise(ctx, 900, 0.8, 0.32, 0.35);
          break;
        case 'best':
          // D Hijaz fanfare: D5 -> F#5 -> A5 -> D6
          this.playTone(ctx, 'triangle', 587.33, 587.33, 0.1, 0.3, 0);
          this.playTone(ctx, 'triangle', 739.99, 739.99, 0.1, 0.3, 0.08);
          this.playTone(ctx, 'triangle', 880.0, 880.0, 0.1, 0.3, 0.16);
          this.playTone(ctx, 'triangle', 1174.66, 1174.66, 0.22, 0.3, 0.24);
          break;
        default:
          break;
      }
    }
  }

  private startMusicLoop(): void {
    if (this.musicTimer !== null || typeof window === 'undefined') {
      return;
    }
    this.musicTimer = window.setInterval(() => {
      if (this.muted || !this.playing) {
        return;
      }
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running') {
        return;
      }
      this.triggerArabianStep(ctx, this.musicStep);
      this.musicStep = (this.musicStep + 1) % TOTAL_STEPS;
    }, STEP_MS);
  }

  private stopMusicLoop(): void {
    if (this.musicTimer !== null && typeof window !== 'undefined') {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }

  private triggerArabianStep(ctx: AudioContext, step: number): void {
    const barStep = step % 16;

    // 1. Maqsum Darbuka Percussion
    if (DUM_STEPS.has(barStep)) {
      this.playDarbukaDum(ctx);
    } else if (TEK_STEPS.has(barStep)) {
      this.playFilteredNoise(ctx, 2600, 2.2, 0.075, 0.15, 'bandpass');
    } else if (KA_STEPS.has(barStep)) {
      this.playFilteredNoise(ctx, 3600, 3.0, 0.045, 0.06, 'bandpass');
    }

    // 2. Oud Plucked Lead Melody (D Hijaz)
    const oudFreq = OUD_MELODY[step];
    if (oudFreq !== undefined) {
      this.playOudPluck(ctx, oudFreq);
    }

    // 3. Warm Bass Drone / Pulse
    const bassFreq = BASS_STEPS[step];
    if (bassFreq !== undefined) {
      this.playBassPulse(ctx, bassFreq);
    }
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') {
      return null;
    }
    const AudioCtx =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) {
      return null;
    }
    if (!this.ctx) {
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(this.muted ? 0 : 0.6, ctx.currentTime);

      const compressor = ctx.createDynamicsCompressor();
      master.connect(compressor);
      compressor.connect(ctx.destination);

      this.ctx = ctx;
      this.masterGain = master;
      this.noiseBuffer = this.createNoiseBuffer(ctx, 0.35);
    }
    return this.ctx;
  }

  private createNoiseBuffer(ctx: AudioContext, duration: number): AudioBuffer | null {
    if (typeof ctx.createBuffer !== 'function') {
      return null;
    }
    const sampleCount = Math.max(1, Math.floor(ctx.sampleRate * duration));
    const buffer = ctx.createBuffer(1, sampleCount, ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < sampleCount; i++) {
      data[i] = Math.random() * 2 - 1;
    }
    return buffer;
  }

  private playDarbukaDum(ctx: AudioContext): void {
    const dest = this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();

    osc.type = 'sine';
    osc.frequency.setValueAtTime(125, now);
    osc.frequency.exponentialRampToValueAtTime(52, now + 0.14);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.26, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.18);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(now);
    osc.stop(now + 0.19);
  }

  private playOudPluck(ctx: AudioContext, freq: number): void {
    const dest = this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;

    const saw = ctx.createOscillator();
    const tri = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    saw.type = 'sawtooth';
    saw.frequency.setValueAtTime(freq, now);

    tri.type = 'triangle';
    tri.frequency.setValueAtTime(freq * 1.003, now); // subtle chorus warmth

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(2600, now);
    filter.frequency.exponentialRampToValueAtTime(620, now + 0.22);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.14, now + 0.008);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.26);

    saw.connect(filter);
    tri.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    saw.start(now);
    tri.start(now);
    saw.stop(now + 0.27);
    tri.stop(now + 0.27);
  }

  private playBassPulse(ctx: AudioContext, freq: number): void {
    const dest = this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;
    const osc = ctx.createOscillator();
    const filter = ctx.createBiquadFilter();
    const gain = ctx.createGain();

    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(freq, now);

    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(280, now);

    gain.gain.setValueAtTime(0.001, now);
    gain.gain.linearRampToValueAtTime(0.12, now + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.001, now + 0.21);

    osc.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    osc.start(now);
    osc.stop(now + 0.22);
  }

  private playFilteredNoise(
    ctx: AudioContext,
    centerFreq: number,
    q: number,
    duration: number,
    volume: number,
    filterType: BiquadFilterType = 'lowpass'
  ): void {
    if (!this.noiseBuffer || typeof ctx.createBufferSource !== 'function') {
      return;
    }
    const dest = this.masterGain ?? ctx.destination;
    const now = ctx.currentTime;

    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = filterType;
    filter.frequency.setValueAtTime(centerFreq, now);
    filter.Q.setValueAtTime(q, now);

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(volume, now);
    gain.gain.exponentialRampToValueAtTime(0.001, now + duration);

    src.connect(filter);
    filter.connect(gain);
    gain.connect(dest);

    src.start(now);
    src.stop(now + duration);
  }

  private playTone(
    ctx: AudioContext,
    type: OscillatorType,
    startFreq: number,
    endFreq: number,
    duration: number,
    volume: number,
    delay = 0
  ): void {
    const dest = this.masterGain ?? ctx.destination;
    const startTime = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(startFreq, startTime);
    if (endFreq !== startFreq) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, endFreq), startTime + duration);
    }

    gain.gain.setValueAtTime(volume, startTime);
    gain.gain.exponentialRampToValueAtTime(0.001, startTime + duration);

    osc.connect(gain);
    gain.connect(dest);
    osc.start(startTime);
    osc.stop(startTime + duration);
  }
}
