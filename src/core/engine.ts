import { checkObstacleCollision, checkOrbPickup } from './collision';
import {
  BASE_SPEED,
  DESPAWN_Z,
  MAX_DT,
  SPAWN_Z,
  WAVE_MAX_GAP,
  WAVE_MIN_GAP,
} from './constants';
import {
  createInitialRunner,
  getRunnerBounds,
  moveLane,
  stepRunnerPhysics,
  triggerJump,
  triggerSlide,
} from './physics';
import { createRng, type RngFn } from './rng';
import { computeScore, computeSpeed, evaluateBestScore } from './scoring';
import { generateWave } from './spawner';
import type {
  Collectible,
  GameEvent,
  GameSnapshot,
  InputAction,
  Obstacle,
  PlayerRecord,
  RunSession,
  RunnerState,
} from './types';

export interface RecordStorage {
  load(): PlayerRecord;
  save(record: PlayerRecord): void;
}

export class GameEngine {
  private runner: RunnerState;
  private session: RunSession;
  private obstacles: Obstacle[] = [];
  private collectibles: Collectible[] = [];
  private record: PlayerRecord;
  private nextEntityId = 1;
  private distanceToNextWave = 20;
  private readonly rng: RngFn;
  private readonly storage: RecordStorage;

  constructor(storage: RecordStorage, seed = Date.now()) {
    this.storage = storage;
    this.record = storage.load();
    this.rng = createRng(seed);
    this.runner = createInitialRunner();
    this.session = {
      phase: 'title',
      distance: 0,
      speed: BASE_SPEED,
      orbsCollected: 0,
      score: 0,
      isNewBest: false,
    };
  }

  start(): GameEvent[] {
    if (this.session.phase === 'playing') {
      return [];
    }
    this.resetRunState();
    this.session.phase = 'playing';
    return ['start'];
  }

  restart(): GameEvent[] {
    this.resetRunState();
    this.session.phase = 'playing';
    return ['start'];
  }

  pause(): GameEvent[] {
    if (this.session.phase !== 'playing') {
      return [];
    }
    this.session.phase = 'paused';
    return ['pause'];
  }

  resume(): GameEvent[] {
    if (this.session.phase !== 'paused') {
      return [];
    }
    this.session.phase = 'playing';
    return ['resume'];
  }

  togglePause(): GameEvent[] {
    if (this.session.phase === 'playing') {
      return this.pause();
    }
    if (this.session.phase === 'paused') {
      return this.resume();
    }
    return [];
  }

  toggleMute(): boolean {
    this.record.muted = !this.record.muted;
    this.storage.save({ ...this.record });
    return this.record.muted;
  }

  handleInput(action: InputAction): GameEvent[] {
    if (this.session.phase !== 'playing') {
      return [];
    }
    switch (action) {
      case 'left':
        return moveLane(this.runner, -1) ? ['lane'] : [];
      case 'right':
        return moveLane(this.runner, 1) ? ['lane'] : [];
      case 'jump':
        return triggerJump(this.runner) ? ['jump'] : [];
      case 'slide':
        return triggerSlide(this.runner) ? ['slide'] : [];
    }
  }

  step(rawDt: number): GameEvent[] {
    if (this.session.phase !== 'playing') {
      return [];
    }

    const dt = Math.min(Math.max(rawDt, 0), MAX_DT);
    if (dt === 0) {
      return [];
    }

    const events: GameEvent[] = [];

    stepRunnerPhysics(this.runner, dt);

    const stepDistance = this.session.speed * dt;
    this.session.distance += stepDistance;
    this.session.speed = computeSpeed(this.session.distance);

    for (const obs of this.obstacles) {
      obs.z += stepDistance;
      if (obs.z > DESPAWN_Z) {
        obs.active = false;
      }
    }

    for (const orb of this.collectibles) {
      orb.z += stepDistance;
      if (orb.z > DESPAWN_Z) {
        orb.active = false;
      }
    }

    this.distanceToNextWave -= stepDistance;
    if (this.distanceToNextWave <= 0) {
      const wave = generateWave(this.rng, SPAWN_Z, this.session.distance, this.nextEntityId);
      this.nextEntityId = wave.nextId;
      this.obstacles.push(...wave.obstacles);
      this.collectibles.push(...wave.collectibles);
      const speedFactor = (this.session.speed - BASE_SPEED) * 0.35;
      this.distanceToNextWave =
        WAVE_MIN_GAP + this.rng() * (WAVE_MAX_GAP - WAVE_MIN_GAP) + speedFactor;
    }

    this.obstacles = this.obstacles.filter((o) => o.active);
    this.collectibles = this.collectibles.filter((c) => c.active && !c.collected);

    const runnerBounds = getRunnerBounds(this.runner);

    for (const orb of this.collectibles) {
      if (checkOrbPickup(runnerBounds, orb)) {
        orb.collected = true;
        orb.active = false;
        this.session.orbsCollected += 1;
        events.push('orb');
      }
    }

    this.session.score = computeScore(this.session.distance, this.session.orbsCollected);

    for (const obs of this.obstacles) {
      if (checkObstacleCollision(runnerBounds, obs)) {
        this.session.phase = 'gameover';
        const bestEval = evaluateBestScore(this.session.score, this.record.bestScore);
        this.session.isNewBest = bestEval.isNewBest;
        if (bestEval.isNewBest) {
          this.record.bestScore = bestEval.bestScore;
          this.storage.save({ ...this.record });
          events.push('best');
        }
        events.push('crash');
        break;
      }
    }

    return events;
  }

  getSnapshot(): GameSnapshot {
    return {
      session: { ...this.session },
      runner: { ...this.runner },
      obstacles: this.obstacles,
      collectibles: this.collectibles,
      bestScore: this.record.bestScore,
      muted: this.record.muted,
    };
  }

  private resetRunState(): void {
    this.runner = createInitialRunner();
    this.obstacles = [];
    this.collectibles = [];
    this.distanceToNextWave = 10;
    this.session = {
      phase: 'title',
      distance: 0,
      speed: BASE_SPEED,
      orbsCollected: 0,
      score: 0,
      isNewBest: false,
    };
  }
}
