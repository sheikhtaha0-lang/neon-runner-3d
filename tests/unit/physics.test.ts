import { describe, expect, it } from 'vitest';
import { LANE_WIDTH, OBSTACLE_BOUNDS, SLIDE_DURATION } from '../../src/core/constants';
import {
  createInitialRunner,
  moveLane,
  stepRunnerPhysics,
  triggerJump,
  triggerSlide,
} from '../../src/core/physics';

describe('runner physics', () => {
  it('clamps lateral lane index strictly to [-1, 1]', () => {
    const runner = createInitialRunner();
    expect(runner.lane).toBe(0);

    expect(moveLane(runner, -1)).toBe(true);
    expect(runner.lane).toBe(-1);
    expect(moveLane(runner, -1)).toBe(false);
    expect(runner.lane).toBe(-1);

    expect(moveLane(runner, 1)).toBe(true);
    expect(moveLane(runner, 1)).toBe(true);
    expect(runner.lane).toBe(1);
    expect(moveLane(runner, 1)).toBe(false);
    expect(runner.lane).toBe(1);

    for (let i = 0; i < 60; i++) {
      stepRunnerPhysics(runner, 1 / 60);
    }
    expect(runner.x).toBeCloseTo(LANE_WIDTH, 2);
  });

  it('reaches jump height sufficient to clear low barriers and prevents double-jump', () => {
    const runner = createInitialRunner();
    expect(triggerJump(runner)).toBe(true);
    expect(runner.pose).toBe('jumping');

    // Mid-air jump must be rejected
    stepRunnerPhysics(runner, 0.05);
    expect(runner.y).toBeGreaterThan(0);
    expect(triggerJump(runner)).toBe(false);

    let peakY = runner.y;
    for (let i = 0; i < 120; i++) {
      stepRunnerPhysics(runner, 1 / 60);
      if (runner.y > peakY) {
        peakY = runner.y;
      }
    }
    expect(peakY).toBeGreaterThan(OBSTACLE_BOUNDS.low_barrier.maxY + 0.5);
    expect(runner.y).toBe(0);
    expect(runner.pose).toBe('running');
  });

  it('allows jump to cancel slide and mid-air slide to fast-fall into slide on landing', () => {
    const runner = createInitialRunner();
    expect(triggerSlide(runner)).toBe(true);
    expect(runner.pose).toBe('sliding');
    expect(runner.slideTimer).toBeCloseTo(SLIDE_DURATION, 4);

    // Jump cancels slide immediately
    expect(triggerJump(runner)).toBe(true);
    expect(runner.pose).toBe('jumping');
    expect(runner.slideTimer).toBe(0);

    // Step to mid-air, then trigger slide for fast-fall
    stepRunnerPhysics(runner, 0.1);
    expect(runner.y).toBeGreaterThan(0);
    expect(triggerSlide(runner)).toBe(true);
    expect(runner.queuedSlide).toBe(true);

    // Land quickly and transition directly into sliding pose
    for (let i = 0; i < 30; i++) {
      stepRunnerPhysics(runner, 1 / 60);
      if (runner.y === 0) break;
    }
    expect(runner.y).toBe(0);
    expect(runner.pose).toBe('sliding');
  });
});
