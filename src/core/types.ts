export type LaneIndex = -1 | 0 | 1;

export type RunnerPose = 'running' | 'jumping' | 'sliding';

export type ObstacleKind = 'low_barrier' | 'overhead_beam' | 'full_block';

export type GamePhase = 'title' | 'playing' | 'paused' | 'gameover';

export type InputAction = 'left' | 'right' | 'jump' | 'slide';

export type GameEvent =
  | 'start'
  | 'pause'
  | 'resume'
  | 'lane'
  | 'jump'
  | 'slide'
  | 'orb'
  | 'crash'
  | 'best';

export interface RunnerState {
  lane: LaneIndex;
  x: number;
  y: number;
  vy: number;
  pose: RunnerPose;
  slideTimer: number;
  queuedSlide: boolean;
}

export interface Obstacle {
  id: number;
  kind: ObstacleKind;
  lane: LaneIndex;
  z: number;
  halfWidth: number;
  halfDepth: number;
  minY: number;
  maxY: number;
  active: boolean;
}

export interface Collectible {
  id: number;
  lane: LaneIndex;
  x: number;
  y: number;
  z: number;
  collected: boolean;
  active: boolean;
}

export interface RunSession {
  phase: GamePhase;
  distance: number;
  speed: number;
  orbsCollected: number;
  score: number;
  isNewBest: boolean;
}

export interface PlayerRecord {
  bestScore: number;
  muted: boolean;
}

export interface AABB {
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  minZ: number;
  maxZ: number;
}

export interface GameSnapshot {
  readonly session: Readonly<RunSession>;
  readonly runner: Readonly<RunnerState>;
  readonly obstacles: readonly Obstacle[];
  readonly collectibles: readonly Collectible[];
  readonly bestScore: number;
  readonly muted: boolean;
}
