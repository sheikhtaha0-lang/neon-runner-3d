export const LANE_WIDTH = 3.0;
export const MIN_LANE = -1 as const;
export const MAX_LANE = 1 as const;

export const MAX_DT = 0.05;

export const BASE_SPEED = 20;
export const MAX_SPEED = 46;
export const SPEED_RAMP_DISTANCE = 650;

export const JUMP_VELOCITY = 14.5;
export const GRAVITY = -38.0;
export const FAST_FALL_VELOCITY = -24.0;
export const SLIDE_DURATION = 0.65;
export const LANE_LERP_SPEED = 18.0;

export const RUNNER_STANDING_BOUNDS = {
  halfWidth: 0.42,
  halfDepth: 0.42,
  height: 1.8,
} as const;

export const RUNNER_SLIDING_BOUNDS = {
  halfWidth: 0.42,
  halfDepth: 0.48,
  height: 0.75,
} as const;

export const OBSTACLE_BOUNDS = {
  low_barrier: {
    halfWidth: 1.1,
    halfDepth: 0.4,
    minY: 0,
    maxY: 1.15,
  },
  overhead_beam: {
    halfWidth: 1.2,
    halfDepth: 0.45,
    minY: 1.05,
    maxY: 2.8,
  },
  full_block: {
    halfWidth: 1.15,
    halfDepth: 0.7,
    minY: 0,
    maxY: 3.6,
  },
} as const;

export const SPAWN_Z = -110;
export const DESPAWN_Z = 12;
export const WAVE_MIN_GAP = 22;
export const WAVE_MAX_GAP = 32;

export const ORB_PICKUP_HALF_EXTENT = 0.75;
export const ORB_BONUS_POINTS = 50;
export const DISTANCE_POINTS_PER_METER = 10;
