import { describe, expect, it } from 'vitest';
import { BASE_SPEED, MAX_DT } from '../../src/core/constants';
import { GameEngine, type RecordStorage } from '../../src/core/engine';
import type { PlayerRecord } from '../../src/core/types';

class MemoryStorage implements RecordStorage {
  record: PlayerRecord = { bestScore: 0, muted: false };
  load(): PlayerRecord {
    return { ...this.record };
  }
  save(record: PlayerRecord): void {
    this.record = { ...record };
  }
}

describe('GameEngine', () => {
  it('transitions cleanly between title, playing, paused, and restart', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine(storage, 123);

    expect(engine.getSnapshot().session.phase).toBe('title');
    expect(engine.step(0.016)).toEqual([]);

    expect(engine.start()).toEqual(['start']);
    expect(engine.getSnapshot().session.phase).toBe('playing');

    engine.step(0.05);
    expect(engine.getSnapshot().session.distance).toBeGreaterThan(0);

    expect(engine.togglePause()).toEqual(['pause']);
    expect(engine.getSnapshot().session.phase).toBe('paused');
    const pausedDistance = engine.getSnapshot().session.distance;
    engine.step(0.05);
    expect(engine.getSnapshot().session.distance).toBe(pausedDistance);

    expect(engine.togglePause()).toEqual(['resume']);
    expect(engine.getSnapshot().session.phase).toBe('playing');

    expect(engine.restart()).toEqual(['start']);
    expect(engine.getSnapshot().session.distance).toBe(0);
    expect(engine.getSnapshot().session.score).toBe(0);
    expect(engine.getSnapshot().session.orbsCollected).toBe(0);
  });

  it('clamps large delta-time stalls to MAX_DT to prevent tunneling', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine(storage, 99);
    engine.start();

    engine.step(5.0);
    const snap = engine.getSnapshot();
    expect(snap.session.distance).toBeCloseTo(BASE_SPEED * MAX_DT, 4);
  });

  it('persists mute preference via storage', () => {
    const storage = new MemoryStorage();
    const engine = new GameEngine(storage, 7);

    expect(engine.getSnapshot().muted).toBe(false);
    expect(engine.toggleMute()).toBe(true);
    expect(storage.record.muted).toBe(true);
  });
});
