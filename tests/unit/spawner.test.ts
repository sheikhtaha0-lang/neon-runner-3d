import { describe, expect, it } from 'vitest';
import { createRng } from '../../src/core/rng';
import { generateWave, isWaveSurvivable } from '../../src/core/spawner';

describe('wave spawner', () => {
  it('guarantees 100% survivable paths across 2,500 generated waves at all distance tiers', () => {
    const rng = createRng(42);
    let nextId = 1;

    for (let i = 0; i < 2500; i++) {
      const distance = (i % 2000) * 1.2;
      const wave = generateWave(rng, -110, distance, nextId);
      nextId = wave.nextId;

      expect(wave.obstacles.length).toBeGreaterThanOrEqual(1);
      expect(wave.obstacles.length).toBeLessThanOrEqual(3);
      expect(isWaveSurvivable(wave.obstacles)).toBe(true);

      expect(wave.collectibles.length).toBeGreaterThanOrEqual(3);
      expect(wave.collectibles.length).toBeLessThanOrEqual(5);
      for (const orb of wave.collectibles) {
        expect([-1, 0, 1]).toContain(orb.lane);
        expect(orb.y).toBeGreaterThan(0);
      }
    }
  });

  it('flags 3 simultaneous full_blocks as unsurvivable', () => {
    expect(
      isWaveSurvivable([
        { id: 1, kind: 'full_block', lane: -1, z: -50, halfWidth: 1, halfDepth: 1, minY: 0, maxY: 3.6, active: true },
        { id: 2, kind: 'full_block', lane: 0, z: -50, halfWidth: 1, halfDepth: 1, minY: 0, maxY: 3.6, active: true },
        { id: 3, kind: 'full_block', lane: 1, z: -50, halfWidth: 1, halfDepth: 1, minY: 0, maxY: 3.6, active: true },
      ])
    ).toBe(false);
  });
});
