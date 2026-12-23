import { describe, expect, it } from 'vitest';
import { BASE_SPEED, MAX_SPEED, ORB_BONUS_POINTS } from '../../src/core/constants';
import { computeScore, computeSpeed, evaluateBestScore } from '../../src/core/scoring';

describe('scoring & progressive speed', () => {
  it('ramps speed monotonically between BASE_SPEED and MAX_SPEED', () => {
    expect(computeSpeed(0)).toBe(BASE_SPEED);
    let prev = computeSpeed(0);
    for (let d = 50; d <= 5000; d += 50) {
      const next = computeSpeed(d);
      expect(next).toBeGreaterThanOrEqual(prev);
      expect(next).toBeLessThanOrEqual(MAX_SPEED);
      prev = next;
    }
    expect(computeSpeed(10000)).toBeGreaterThan(MAX_SPEED - 0.1);
  });

  it('combines distance points and orb bonus points accurately', () => {
    expect(computeScore(0, 0)).toBe(0);
    expect(computeScore(12.5, 0)).toBe(125);
    expect(computeScore(12.5, 3)).toBe(125 + 3 * ORB_BONUS_POINTS);
  });

  it('evaluates personal best updates correctly', () => {
    expect(evaluateBestScore(100, 200)).toEqual({ bestScore: 200, isNewBest: false });
    expect(evaluateBestScore(200, 200)).toEqual({ bestScore: 200, isNewBest: false });
    expect(evaluateBestScore(250, 200)).toEqual({ bestScore: 250, isNewBest: true });
  });
});
