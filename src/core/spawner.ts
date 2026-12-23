import { OBSTACLE_BOUNDS } from './constants';
import { laneToX } from './physics';
import type { RngFn } from './rng';
import type { Collectible, LaneIndex, Obstacle, ObstacleKind } from './types';

const LANES: readonly LaneIndex[] = [-1, 0, 1];
const DODGEABLE_KINDS: readonly ObstacleKind[] = ['low_barrier', 'overhead_beam'];

export interface GeneratedWave {
  obstacles: Obstacle[];
  collectibles: Collectible[];
  nextId: number;
}

/**
 * Guarantees at least one lane is survivable (either empty, jumpable low_barrier,
 * or slideable overhead_beam — never 3 simultaneous full_blocks).
 */
export function isWaveSurvivable(obstacles: readonly Obstacle[]): boolean {
  const fullBlockedLanes = new Set<LaneIndex>();
  for (const obs of obstacles) {
    if (obs.kind === 'full_block') {
      fullBlockedLanes.add(obs.lane);
    }
  }
  return fullBlockedLanes.size < LANES.length;
}

function makeObstacle(id: number, kind: ObstacleKind, lane: LaneIndex, z: number): Obstacle {
  const b = OBSTACLE_BOUNDS[kind];
  return {
    id,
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

function pickRandom<T>(rng: RngFn, items: readonly T[]): T {
  const idx = Math.min(items.length - 1, Math.floor(rng() * items.length));
  return items[idx];
}

function shuffleLanes(rng: RngFn): LaneIndex[] {
  const arr: LaneIndex[] = [-1, 0, 1];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i];
    arr[i] = arr[j];
    arr[j] = tmp;
  }
  return arr;
}

export function generateWave(
  rng: RngFn,
  z: number,
  distance: number,
  startId: number
): GeneratedWave {
  let id = startId;
  const lanes = shuffleLanes(rng);
  const obstacles: Obstacle[] = [];

  if (distance < 150) {
    const kind = pickRandom(rng, ['low_barrier', 'overhead_beam', 'full_block'] as const);
    obstacles.push(makeObstacle(id++, kind, lanes[0], z));
  } else if (distance < 500) {
    const count = rng() < 0.45 ? 1 : 2;
    for (let i = 0; i < count; i++) {
      const kind = pickRandom(rng, ['low_barrier', 'overhead_beam', 'full_block'] as const);
      obstacles.push(makeObstacle(id++, kind, lanes[i], z));
    }
  } else {
    const count = rng() < 0.35 ? 2 : 3;
    for (let i = 0; i < count; i++) {
      let kind = pickRandom(rng, ['low_barrier', 'overhead_beam', 'full_block'] as const);
      // Never allow all 3 lanes to become full_block.
      if (i === 2 && obstacles.every((o) => o.kind === 'full_block') && kind === 'full_block') {
        kind = pickRandom(rng, DODGEABLE_KINDS);
      }
      obstacles.push(makeObstacle(id++, kind, lanes[i], z));
    }
  }

  // Place 3-5 collectible orbs along a guaranteed-survivable lane.
  const collectibles: Collectible[] = [];
  const occupiedMap = new Map<LaneIndex, Obstacle>();
  for (const obs of obstacles) {
    occupiedMap.set(obs.lane, obs);
  }

  const openLanes = LANES.filter((l) => !occupiedMap.has(l));
  const targetLane =
    openLanes.length > 0
      ? pickRandom(rng, openLanes)
      : obstacles.find((o) => o.kind !== 'full_block')?.lane ?? 0;

  const laneObs = occupiedMap.get(targetLane);
  const orbCount = 3 + Math.floor(rng() * 3); // 3..5 orbs
  const orbSpacing = 3.2;
  const startOrbZ = z + ((orbCount - 1) * orbSpacing) / 2;

  for (let i = 0; i < orbCount; i++) {
    const orbZ = startOrbZ - i * orbSpacing;
    let orbY = 0.9;
    if (laneObs?.kind === 'low_barrier') {
      // Arc over the barrier
      const distFromObstacle = Math.abs(orbZ - z);
      orbY = distFromObstacle < 2.2 ? 2.05 : 1.15;
    } else if (laneObs?.kind === 'overhead_beam') {
      orbY = 0.5;
    }

    collectibles.push({
      id: id++,
      lane: targetLane,
      x: laneToX(targetLane),
      y: orbY,
      z: orbZ,
      collected: false,
      active: true,
    });
  }

  return { obstacles, collectibles, nextId: id };
}
