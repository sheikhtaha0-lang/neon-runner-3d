# Contracts: Game Engine & Subsystem Interfaces

**Feature**: [spec.md](./spec.md) | **Data Model**: [data-model.md](./data-model.md)

## 1. Core Simulation Contract (`src/core/engine.ts`)

```ts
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

export interface GameSnapshot {
  readonly session: Readonly<RunSession>;
  readonly runner: Readonly<RunnerState>;
  readonly obstacles: readonly Obstacle[];
  readonly collectibles: readonly Collectible[];
  readonly bestScore: number;
  readonly muted: boolean;
}

export interface GameEngine {
  start(): void;
  restart(): void;
  pause(): void;
  resume(): void;
  togglePause(): void;
  toggleMute(): boolean;
  handleInput(action: InputAction): void;
  step(rawDt: number): readonly GameEvent[];
  getSnapshot(): GameSnapshot;
}
```

## 2. Storage Contract (`src/io/storage.ts`)

```ts
export interface RecordStorage {
  load(): PlayerRecord;
  save(record: PlayerRecord): void;
}
```
- Must never throw if `localStorage` is unavailable, disabled, or quota-exceeded; falls back to in-memory state.

## 3. Audio Contract (`src/io/audio.ts`)

```ts
export interface SoundEffects {
  setMuted(muted: boolean): void;
  playEvents(events: readonly GameEvent[]): void;
}
```
- Lazily initializes/resumes `AudioContext` on first user interaction.
- Emits zero sound when `muted === true`.

## 4. Renderer Contract (`src/render/sceneRenderer.ts`)

```ts
export interface SceneRenderer {
  sync(snapshot: GameSnapshot, events: readonly GameEvent[], dt: number): void;
  resize(width: number, height: number): void;
  dispose(): void;
}
```
- Reads `GameSnapshot` without mutating simulation state.
- Triggers pooled burst particles on `'orb'` and `'crash'` events and camera shake on `'crash'`.

## 5. HUD Contract (`src/io/hud.ts`)

```ts
export interface HudCallbacks {
  onStart(): void;
  onRestart(): void;
  onResume(): void;
  onTogglePause(): void;
  onToggleMute(): void;
}

export interface HudController {
  sync(snapshot: GameSnapshot): void;
}
```
- Updates Score, Orbs, Distance/Speed, Personal Best, Mute icon, and toggles Title / Paused / Game Over overlays based on `session.phase`.
