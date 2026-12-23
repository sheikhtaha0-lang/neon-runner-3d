---

description: "Actionable, dependency-ordered task list for Neon Runner 3D"
---

# Tasks: Neon Runner 3D — Core Endless Runner Game

**Input**: Design documents from `/specs/001-3d-endless-runner/`

**Prerequisites**: `plan.md`, `spec.md`, `research.md`, `data-model.md`, `contracts/game-engine.md`, `quickstart.md`

**Organization**: Tasks are grouped by phase and user story to enable independent implementation and testing.

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize Vite + TypeScript + Three.js + Vitest project structure and base shell.

- [X] T001 Create `.gitignore` with Node, Vite build, log, env, and OS ignore patterns in `.gitignore`
- [X] T002 [P] Create `package.json` with `three`, `@types/three`, `typescript`, `vite`, and `vitest` scripts in `package.json`
- [X] T003 [P] Create strict TypeScript configuration in `tsconfig.json`
- [X] T004 [P] Create Vite and Vitest configuration in `vite.config.ts`
- [X] T005 [P] Create application HTML shell with HUD and overlay containers in `index.html`
- [X] T006 [P] Create synthwave neon HUD and overlay styles in `src/style.css`
- [X] T007 Install project dependencies via `npm.cmd install` in `package.json`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core constants, canonical types, deterministic PRNG, and resilient storage adapter.

- [X] T008 [P] Define tuned gameplay, speed, bound, and scoring constants in `src/core/constants.ts`
- [X] T009 [P] Define canonical `RunnerState`, `Obstacle`, `Collectible`, `RunSession`, `PlayerRecord`, `InputAction`, `GameEvent`, and `GameSnapshot` types citing `data-model.md` (`RunnerState.lane`, `RunnerState.pose`, `Obstacle.kind`, `RunSession.phase`) in `src/core/types.ts`
- [X] T010 [P] Implement deterministic Mulberry32 PRNG helper in `src/core/rng.ts`
- [X] T011 [P] Implement resilient `RecordStorage` (`localStorage` with in-memory fallback) for `data-model.md` (`PlayerRecord.bestScore`, `PlayerRecord.muted`) in `src/io/storage.ts`

**Checkpoint**: Foundation ready — user story implementation can proceed.

---

## Phase 3: User Story 1 - Start, Run, and Dodge Obstacles in 3D (Priority: P1) 🎯 MVP

**Goal**: Deliver the playable 3D endless runner loop with 3-lane dodging, jump/slide/fast-fall, 3 obstacle archetypes, collision Game Over, and <1s restart.

**Independent Test**: Launch app, click Play, switch lanes, jump over a low barrier, slide under an overhead gate, collide to trigger Game Over, and restart cleanly.

### Tests for User Story 1

- [X] T012 [P] [US1] Write unit tests for lane clamping, jump arc, no double-jump, and mid-air fast-fall slide in `tests/unit/physics.test.ts`
- [X] T013 [P] [US1] Write unit tests for `low_barrier`, `overhead_beam`, `full_block`, and orb AABB checks in `tests/unit/collision.test.ts`

### Implementation for User Story 1

- [X] T014 [P] [US1] Implement runner kinematics (`moveLane`, `triggerJump`, `triggerSlide`, `stepRunnerPhysics`, `getRunnerBounds`) enforcing `data-model.md` (`RunnerState.lane`, `RunnerState.x`, `RunnerState.y`, `RunnerState.slideTimer`, `RunnerState.queuedSlide`) in `src/core/physics.ts`
- [X] T015 [P] [US1] Implement AABB overlap and hazard/orb collision checks citing `data-model.md` (`Obstacle.minY`, `Obstacle.maxY`, `Obstacle.halfWidth`, `Obstacle.halfDepth`) in `src/core/collision.ts`
- [X] T016 [P] [US1] Create shared neon materials and procedural 256×256 grid texture in `src/render/materials.ts`
- [X] T017 [P] [US1] Create recycled 8-segment 3D neon track, synthwave sun, and starfield in `src/render/track.ts`
- [X] T018 [P] [US1] Create procedural low-poly cyber-runner mesh with lane banking and jump/slide poses in `src/render/runnerMesh.ts`
- [X] T019 [P] [US1] Create pre-allocated Three.js pools for `low_barrier`, `overhead_beam`, `full_block`, `neon_orb`, and burst particles in `src/render/objectPool.ts`
- [X] T020 [US1] Implement `SceneRenderer` with `devicePixelRatio <= 2`, exponential fog, camera tracking, crash shake, and resize handling in `src/render/sceneRenderer.ts`
- [X] T021 [US1] Implement keyboard and touch swipe input bindings in `src/io/input.ts`
- [X] T022 [US1] Implement core `GameEngine` lifecycle (`title`, `playing`, `paused`, `gameover`) and `MAX_DT` clamping in `src/core/engine.ts`

**Checkpoint**: User Story 1 core 3D runner loop is functional and independently testable.

---

## Phase 4: User Story 2 - Collect Neon Orbs, Score Points, and Beat High Scores (Priority: P2)

**Goal**: Add continuous distance scoring, collectible neon orbs, live HUD counters, and persistent personal best tracking.

**Independent Test**: Run and collect orbs, verify HUD updates live, collide to see Game Over summary with New Best badge, reload page to verify persisted Best score.

### Tests for User Story 2

- [X] T023 [P] [US2] Write unit tests for distance scoring, orb bonus, speed curve bounds, and personal best evaluation in `tests/unit/scoring.test.ts`

### Implementation for User Story 2

- [X] T024 [P] [US2] Implement `computeSpeed`, `computeScore`, and `evaluateBestScore` enforcing `data-model.md` (`RunSession.speed`, `RunSession.score`, `RunSession.isNewBest`) in `src/core/scoring.ts`
- [X] T025 [US2] Implement `HudController` updating Score, Orbs, Speed/Distance, Best, and Title/Paused/Game Over overlays in `src/io/hud.ts`
- [X] T026 [US2] Integrate orb collection events, score updates, and `RecordStorage` persistence into `src/core/engine.ts`

**Checkpoint**: User Stories 1 and 2 work together with full scoring and persistence.

---

## Phase 5: User Story 3 - Progressive Speed & Dynamic Obstacle Patterns (Priority: P3)

**Goal**: Escalate forward speed smoothly over distance while spawning varied obstacle waves and orb arcs that always guarantee at least one survivable path.

**Independent Test**: Simulate 2,000+ consecutive waves across all distance tiers and verify 100% passability and smooth speed progression.

### Tests for User Story 3

- [X] T027 [P] [US3] Write unit tests generating 2,000+ waves across distance tiers verifying `isWaveSurvivable` and orb placement in `tests/unit/spawner.test.ts`

### Implementation for User Story 3

- [X] T028 [US3] Implement `isWaveSurvivable` and `generateWave` producing guaranteed-passable obstacle patterns and reachable orb lines/arcs in `src/core/spawner.ts`
- [X] T029 [US3] Wire progressive speed curve and dynamic wave spawning into `src/core/engine.ts`

**Checkpoint**: Endless progression and guaranteed-passable wave spawning verified.

---

## Phase 6: User Story 4 - Pause, Arcade Audio Feedback, and Visual Polish (Priority: P4)

**Goal**: Add manual/auto-pause on focus loss, procedural Web Audio API sound effects with mute toggle, and main loop wiring.

**Independent Test**: Pause/resume via `P`/`Esc` and tab blur, toggle mute via `M` or HUD button, verify particle bursts and audio cues on actions/pickups/crash.

### Tests for User Story 4

- [X] T030 [P] [US4] Write unit tests for `GameEngine` state machine, `MAX_DT` clamping, instant restart, and storage failure fallback in `tests/unit/engine.test.ts`

### Implementation for User Story 4

- [X] T031 [P] [US4] Implement procedural Web Audio API `SoundEffects` synthesizer with lazy unlock and mute toggle in `src/io/audio.ts`
- [X] T032 [US4] Wire `GameEngine`, `SceneRenderer`, `HudController`, `SoundEffects`, input handlers, and `requestAnimationFrame` loop in `src/main.ts`

**Checkpoint**: All 4 user stories complete and integrated.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Final verification gates and live browser playtest.

- [X] T033 Run strict TypeScript typecheck (`npx.cmd tsc --noEmit`) across the workspace
- [X] T034 Run all Vitest unit test suites (`npm.cmd test`) and confirm 100% pass
- [X] T035 Run production Vite build (`npm.cmd run build`) and confirm clean bundle output
- [ ] T036 Start Vite dev server and execute live browser playtest verifying Title, Playing, controls, Pause/Mute, Game Over, Restart, and zero console errors

---

## Dependencies & Execution Order

- **Phase 1 (Setup)** -> **Phase 2 (Foundational)** -> **Phase 3 (US1)** -> **Phase 4 (US2)** -> **Phase 5 (US3)** -> **Phase 6 (US4)** -> **Phase 7 (Verification)**.
- Within each phase, tasks marked `[P]` operate on distinct files and can be created in parallel.

## Implementation Strategy

- **MVP First**: Phases 1–3 deliver a complete playable 3D endless runner.
- **Incremental Polish**: Phases 4–6 layer scoring/orbs/HUD, progressive wave spawning, and audio/pause/particles cleanly onto `GameEngine`.
