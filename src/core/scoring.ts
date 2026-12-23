import {
  BASE_SPEED,
  DISTANCE_POINTS_PER_METER,
  MAX_SPEED,
  ORB_BONUS_POINTS,
  SPEED_RAMP_DISTANCE,
} from './constants';

export function computeSpeed(distance: number): number {
  const clampedDistance = Math.max(0, distance);
  const progress = 1 - Math.exp(-clampedDistance / SPEED_RAMP_DISTANCE);
  return BASE_SPEED + (MAX_SPEED - BASE_SPEED) * progress;
}

export function computeScore(distance: number, orbsCollected: number): number {
  const d = Math.max(0, distance);
  const o = Math.max(0, Math.floor(orbsCollected));
  return Math.floor(d * DISTANCE_POINTS_PER_METER) + o * ORB_BONUS_POINTS;
}

export function evaluateBestScore(
  score: number,
  currentBest: number
): { bestScore: number; isNewBest: boolean } {
  const normalizedScore = Math.max(0, Math.floor(score));
  const normalizedBest = Math.max(0, Math.floor(currentBest));
  if (normalizedScore > normalizedBest) {
    return { bestScore: normalizedScore, isNewBest: true };
  }
  return { bestScore: normalizedBest, isNewBest: false };
}
