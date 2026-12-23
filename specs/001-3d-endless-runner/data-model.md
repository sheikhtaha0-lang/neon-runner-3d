# Data Model: Neon Runner 3D

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-21

## Entities & Field Constraints

### 1. `RunnerState`

Represents the player-controlled avatar's kinematic state in world space.

| Field | Type | Constraints / Invariants |
|---|---|---|
| `lane` | `-1 \| 0 \| 1` | Discrete lane index (`-1` Left, `0` Center, `1` Right). Clamped strictly to `[-1, 1]`. |
| `x` | `number` | Lateral world position in `[-3.0, 3.0]`, smoothly converging toward `lane * 3.0`. |
| `y` | `number` | Vertical height above track in `[0, +inf)`, `0` when grounded. |
| `vy` | `number` | Vertical velocity (units/sec). |
| `pose` | `'running' \| 'jumping' \| 'sliding'` | Active movement pose. |
| `slideTimer` | `number` | Remaining slide duration in `[0, 0.65]` seconds. |
| `queuedSlide` | `boolean` | When `true` during mid-air fast-fall, transitions to `'sliding'` immediately on landing. |

**State Transitions**:
- `running -> jumping`: When `y === 0` and Jump input received (`vy = JUMP_VELOCITY`).
- `sliding -> jumping`: Jump input cancels slide immediately (`slideTimer = 0`, `pose = 'jumping'`, `vy = JUMP_VELOCITY`).
- `running -> sliding`: Slide input while grounded (`pose = 'sliding'`, `slideTimer = 0.65`).
- `jumping -> sliding`: Slide input while airborne sets `vy = Math.min(vy, FAST_FALL_VELOCITY)` and `queuedSlide = true`; on landing (`y <= 0`), enters `pose = 'sliding'` with `slideTimer = 0.65`.
- `jumping -> running`: On landing (`y <= 0`) when `queuedSlide === false`.
- `sliding -> running`: When `slideTimer <= 0`.

---

### 2. `Obstacle`

Represents an active hazard on the 3D track.

| Field | Type | Constraints / Invariants |
|---|---|---|
| `id` | `number` | Unique positive integer per run. |
| `kind` | `'low_barrier' \| 'overhead_beam' \| 'full_block'` | Hazard category determining height profile and visual mesh. |
| `lane` | `-1 \| 0 \| 1` | Discrete lane occupied by the obstacle. |
| `z` | `number` | Longitudinal world position (`< 0` ahead of runner, despawns at `z > 12`). |
| `halfWidth` | `number` | `> 0`; lateral collision half-extent. |
| `halfDepth` | `number` | `> 0`; longitudinal collision half-extent. |
| `minY` | `number` | `>= 0`; bottom Y collision bound (`1.05` for `overhead_beam`, `0` otherwise). |
| `maxY` | `number` | `> minY`; top Y collision bound (`1.15` low, `2.8` overhead, `3.6` full). |
| `active` | `boolean` | `true` while live on the track. |

---

### 3. `Collectible` (Neon Orb)

Represents a glowing pickup item along reachable paths.

| Field | Type | Constraints / Invariants |
|---|---|---|
| `id` | `number` | Unique positive integer per run. |
| `lane` | `-1 \| 0 \| 1` | Discrete lane index. |
| `x` | `number` | World X (`lane * 3.0`). |
| `y` | `number` | Elevation (`0.9` ground path, `2.0` jump arc, `0.5` slide path). |
| `z` | `number` | Longitudinal world position. |
| `collected` | `boolean` | `true` once picked up by the runner. |
| `active` | `boolean` | `true` while live on the track. |

---

### 4. `RunSession`

Represents the current run's lifecycle and scoring state.

| Field | Type | Constraints / Invariants |
|---|---|---|
| `phase` | `'title' \| 'playing' \| 'paused' \| 'gameover'` | Current game lifecycle phase. |
| `distance` | `number` | `>= 0`; total distance traveled in the current run. |
| `speed` | `number` | Clamped to `[20, 46]` units/sec, monotonically increasing with `distance`. |
| `orbsCollected` | `number` | Integer `>= 0`. |
| `score` | `number` | Integer `>= 0` (`Math.floor(distance * 10) + orbsCollected * 50`). |
| `isNewBest` | `boolean` | `true` if `score` exceeded `PlayerRecord.bestScore` on Game Over. |

---

### 5. `PlayerRecord`

Persisted player summary.

| Field | Type | Constraints / Invariants |
|---|---|---|
| `bestScore` | `number` | Integer `>= 0`; highest achieved score. |
| `muted` | `boolean` | Audio mute preference (`false` by default). |
