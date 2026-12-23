import { describe, expect, it } from 'vitest';
import { checkObstacleCollision, checkOrbPickup } from '../../src/core/collision';
import { OBSTACLE_BOUNDS } from '../../src/core/constants';
import { createInitialRunner, getRunnerBounds } from '../../src/core/physics';
import type { Collectible, Obstacle } from '../../src/core/types';

function makeObstacle(kind: Obstacle['kind'], lane: Obstacle['lane'], z = 0): Obstacle {
  const b = OBSTACLE_BOUNDS[kind];
  return {
    id: 1,
    kind,
    lane,
    z,
    halfWidth: b.halfWidth,
    halfDepth: b.halfDepth,
    minY: b.minY,
    maxY: b.maxY,
    active: true,
  };
}

describe('collision detection', () => {
  it('detects low_barrier hit while running and clearance at jump peak', () => {
    const runner = createInitialRunner();
    const barrier = makeObstacle('low_barrier', 0, 0);

    expect(checkObstacleCollision(getRunnerBounds(runner), barrier)).toBe(true);

    runner.y = 1.5;
    runner.pose = 'jumping';
    expect(checkObstacleCollision(getRunnerBounds(runner), barrier)).toBe(false);
  });

  it('detects overhead_beam hit while standing and clearance while sliding', () => {
    const runner = createInitialRunner();
    const beam = makeObstacle('overhead_beam', 0, 0);

    expect(checkObstacleCollision(getRunnerBounds(runner), beam)).toBe(true);

    runner.pose = 'sliding';
    expect(checkObstacleCollision(getRunnerBounds(runner), beam)).toBe(false);
  });

  it('detects full_block collision in same lane regardless of pose, safe in adjacent lane', () => {
    const runner = createInitialRunner();
    const block = makeObstacle('full_block', 0, 0);

    expect(checkObstacleCollision(getRunnerBounds(runner), block)).toBe(true);
    runner.pose = 'sliding';
    expect(checkObstacleCollision(getRunnerBounds(runner), block)).toBe(true);
    runner.y = 2.0;
    runner.pose = 'jumping';
    expect(checkObstacleCollision(getRunnerBounds(runner), block)).toBe(true);

    const rightBlock = makeObstacle('full_block', 1, 0);
    expect(checkObstacleCollision(getRunnerBounds(runner), rightBlock)).toBe(false);
  });

  it('detects neon orb pickup when overlapping', () => {
    const runner = createInitialRunner();
    const orb: Collectible = {
      id: 10,
      lane: 0,
      x: 0,
      y: 0.9,
      z: 0,
      collected: false,
      active: true,
    };

    expect(checkOrbPickup(getRunnerBounds(runner), orb)).toBe(true);
    orb.collected = true;
    expect(checkOrbPickup(getRunnerBounds(runner), orb)).toBe(false);
  });
});
