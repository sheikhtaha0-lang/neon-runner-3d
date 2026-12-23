# Implementation Plan: Neon Runner 3D — Core Endless Runner Game

**Branch**: `001-3d-endless-runner` | **Date**: 2026-12-21 | **Spec**: [spec.md](./spec.md)

**Note**: This template is filled in by the `/speckit-plan` command; its definition describes the execution workflow.

## Summary

Build **Neon Runner 3D**, an instant-play, stylized low-poly neon arcade 3D endless runner in the browser using **Three.js + TypeScript + Vite**. All simulation logic—3-lane lateral movement, jump/slide/fast-fall kinematics, AABB collision detection, progressive speed scaling, guaranteed-passable obstacle wave generation, and scoring—is isolated in pure TypeScript under `src/core/` and verified with **Vitest**, while `src/render/` provides pooled procedural Three.js visuals targeting 60 FPS on integrated GPU hardware (`Intel(R) UHD Graphics`) and `src/io/` handles keyboard/touch input, Web Audio synthesis, resilient `localStorage`, and the neon HUD.

## Technical Context

**Language/Version**: TypeScript 5.x (strict mode), ES2022 target

**Primary Dependencies**: `three` (WebGL 3D rendering), `@types/three`, `vite` (dev server & bundler)

**Storage**: Browser `localStorage` (`neon-runner-3d-record-v1`) with graceful in-memory fallback when restricted

**Testing**: `vitest` (unit tests for pure simulation in `src/core/`), `tsc --noEmit` (strict typecheck), live browser playtest

**Target Platform**: Modern desktop and mobile web browsers (WebGL2/WebGL1 + Web Audio API)

**Project Type**: Single-project client-side web game

**Performance Goals**: Steady 60 FPS (minimum >50 FPS) on integrated GPU (`Intel(R) UHD Graphics`), <1s restart, <5s time-to-play

**Constraints**: Zero external 3D/audio assets; pooled/shared geometries & materials; `devicePixelRatio <= 2`; `MAX_DT = 0.05s` clamp; offline-capable single-player v1

**Scale/Scope**: 1 playable 3D endless corridor, 3 obstacle archetypes, collectible neon orbs, 4 lifecycle phases (`title`, `playing`, `paused`, `gameover`), keyboard + touch controls

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle | Status | How Plan Satisfies It |
|---|---|---|
| I. Gameplay-First 60 FPS Feel | PASS | `MAX_DT = 0.05` clamp prevents tunneling; responsive lane/jump/slide physics; pooled rendering & DPR cap `<= 2`. |
| II. Procedural Stylized Low-Poly Visuals | PASS | 100% procedural Three.js geometry, canvas neon grid texture, and pooled particle bursts; high-contrast neon palette. |
| III. Modular Decoupled Architecture | PASS | `src/core/` has zero Three.js or DOM imports; `src/render/` and `src/io/` consume immutable `GameSnapshot` & `GameEvent[]`. |
| IV. Automated Verification & Visual Validation | PASS | 5 Vitest unit suites (`physics`, `collision`, `spawner`, `scoring`, `engine`) + `tsc --noEmit` + Vite build + live browser playtest. |
| V. Simplicity & Instant Playability | PASS | Zero backend, zero auth, instant title-to-play flow, keyboard + touch swipe, <1s Game Over restart. |

*Post-Phase 1 Re-check*: All 5 principles remain satisfied with zero violations.

## Project Structure

### Documentation (this feature)

```text
specs/001-3d-endless-runner/
├── plan.md              # This file (/speckit-plan output)
├── research.md          # Phase 0 technical decisions
├── data-model.md        # Phase 1 entities, constraints & transitions
├── quickstart.md        # Phase 1 setup & validation guide
├── contracts/
│   └── game-engine.md   # Phase 1 subsystem interfaces
└── tasks.md             # Phase 2 output (/speckit-tasks)
```

### Source Code (repository root)

```text
index.html
package.json
tsconfig.json
vite.config.ts
.gitignore
src/
├── main.ts                  # Application entry point & requestAnimationFrame loop
├── style.css                # Synthwave HUD & overlay styling
├── core/
│   ├── constants.ts         # Tuned gameplay, bounds & speed constants
│   ├── types.ts             # Canonical state & event types
│   ├── rng.ts               # Deterministic Mulberry32 PRNG
│   ├── physics.ts           # Lane movement, jump, slide & fast-fall kinematics
│   ├── collision.ts         # AABB overlap checks for obstacles & orbs
│   ├── scoring.ts           # Progressive speed curve, score & best-score helpers
│   ├── spawner.ts           # Guaranteed-passable wave & orb generator
│   └── engine.ts            # GameEngine state machine & step loop
├── render/
│   ├── materials.ts         # Shared neon materials & procedural grid texture
│   ├── track.ts             # Recycled 3D neon corridor, synthwave sun & starfield
│   ├── runnerMesh.ts        # Procedural low-poly cyber-runner & pose animations
│   ├── objectPool.ts        # Pooled obstacle/orb meshes & burst particles
│   └── sceneRenderer.ts     # Three.js WebGLRenderer, camera, lighting & resize
└── io/
    ├── storage.ts           # Safe localStorage persistence with memory fallback
    ├── audio.ts             # Procedural Web Audio API arcade sound effects
    ├── input.ts             # Keyboard, touch swipe & window blur/visibility hooks
    └── hud.ts               # HUD counters & Title/Pause/Game Over overlays
tests/
└── unit/
    ├── physics.test.ts
    ├── collision.test.ts
    ├── spawner.test.ts
    ├── scoring.test.ts
    └── engine.test.ts
```

**Structure Decision**: Single-project Vite + TypeScript layout separating pure simulation (`src/core/`), 3D rendering (`src/render/`), and browser I/O (`src/io/`), matching Constitution Principle III.

## Complexity Tracking

No constitution violations; table intentionally omitted.
