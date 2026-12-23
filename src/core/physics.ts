import {
  FAST_FALL_VELOCITY,
  GRAVITY,
  JUMP_VELOCITY,
  LANE_LERP_SPEED,
  LANE_WIDTH,
  MAX_LANE,
  MIN_LANE,
  RUNNER_SLIDING_BOUNDS,
  RUNNER_STANDING_BOUNDS,
  SLIDE_DURATION,
} from './constants';
import type { AABB, LaneIndex, RunnerState } from './types';

export function createInitialRunner(): RunnerState {
  return {
    lane: 0,
    x: 0,
    y: 0,
    vy: 0,
    pose: 'running',
    slideTimer: 0,
    queuedSlide: false,
  };
}

export function laneToX(lane: LaneIndex): number {
  return lane * LANE_WIDTH;
}

export function moveLane(runner: RunnerState, delta: -1 | 1): boolean {
  const next = Math.max(MIN_LANE, Math.min(MAX_LANE, runner.lane + delta)) as LaneIndex;
  if (next === runner.lane) {
    return false;
  }
  runner.lane = next;
  return true;
}

export function triggerJump(runner: RunnerState): boolean {
  if (runner.y > 0) {
    return false;
  }
  runner.pose = 'jumping';
  runner.vy = JUMP_VELOCITY;
  runner.slideTimer = 0;
  runner.queuedSlide = false;
  return true;
}

export function triggerSlide(runner: RunnerState): boolean {
  if (runner.y > 0) {
    runner.vy = Math.min(runner.vy, FAST_FALL_VELOCITY);
    runner.queuedSlide = true;
    return true;
  }
  if (runner.pose === 'sliding') {
    runner.slideTimer = SLIDE_DURATION;
    return false;
  }
  runner.pose = 'sliding';
  runner.slideTimer = SLIDE_DURATION;
  runner.queuedSlide = false;
  return true;
}

export function stepRunnerPhysics(runner: RunnerState, dt: number): void {
  const targetX = laneToX(runner.lane);
  const alpha = 1 - Math.exp(-LANE_LERP_SPEED * dt);
  runner.x += (targetX - runner.x) * alpha;
  if (Math.abs(targetX - runner.x) < 0.002) {
    runner.x = targetX;
  }
  runner.x = Math.max(-LANE_WIDTH, Math.min(LANE_WIDTH, runner.x));

  if (runner.y > 0 || runner.vy > 0) {
    runner.y += runner.vy * dt;
    runner.vy += GRAVITY * dt;
    if (runner.y <= 0) {
      runner.y = 0;
      runner.vy = 0;
      if (runner.queuedSlide) {
        runner.pose = 'sliding';
        runner.slideTimer = SLIDE_DURATION;
        runner.queuedSlide = false;
      } else {
        runner.pose = 'running';
      }
    }
  } else if (runner.pose === 'sliding') {
    runner.slideTimer -= dt;
    if (runner.slideTimer <= 0) {
      runner.slideTimer = 0;
      runner.pose = 'running';
    }
  }
}

export function getRunnerBounds(runner: RunnerState): AABB {
  const profile =
    runner.pose === 'sliding' ? RUNNER_SLIDING_BOUNDS : RUNNER_STANDING_BOUNDS;
  return {
    minX: runner.x - profile.halfWidth,
    maxX: runner.x + profile.halfWidth,
    minY: runner.y,
    maxY: runner.y + profile.height,
    minZ: -profile.halfDepth,
    maxZ: profile.halfDepth,
  };
}
