import { ORB_PICKUP_HALF_EXTENT } from './constants';
import { laneToX } from './physics';
import type { AABB, Collectible, Obstacle } from './types';

export function boxesOverlap(a: AABB, b: AABB): boolean {
  return (
    a.minX < b.maxX &&
    a.maxX > b.minX &&
    a.minY < b.maxY &&
    a.maxY > b.minY &&
    a.minZ < b.maxZ &&
    a.maxZ > b.minZ
  );
}

export function getObstacleBounds(obstacle: Obstacle): AABB {
  const cx = laneToX(obstacle.lane);
  return {
    minX: cx - obstacle.halfWidth,
    maxX: cx + obstacle.halfWidth,
    minY: obstacle.minY,
    maxY: obstacle.maxY,
    minZ: obstacle.z - obstacle.halfDepth,
    maxZ: obstacle.z + obstacle.halfDepth,
  };
}

export function checkObstacleCollision(runnerBounds: AABB, obstacle: Obstacle): boolean {
  if (!obstacle.active) {
    return false;
  }
  return boxesOverlap(runnerBounds, getObstacleBounds(obstacle));
}

export function checkOrbPickup(runnerBounds: AABB, orb: Collectible): boolean {
  if (!orb.active || orb.collected) {
    return false;
  }
  const orbBounds: AABB = {
    minX: orb.x - ORB_PICKUP_HALF_EXTENT,
    maxX: orb.x + ORB_PICKUP_HALF_EXTENT,
    minY: orb.y - ORB_PICKUP_HALF_EXTENT,
    maxY: orb.y + ORB_PICKUP_HALF_EXTENT,
    minZ: orb.z - ORB_PICKUP_HALF_EXTENT,
    maxZ: orb.z + ORB_PICKUP_HALF_EXTENT,
  };
  return boxesOverlap(runnerBounds, orbBounds);
}
