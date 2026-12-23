<!--
Sync Impact Report
- Version change: template -> 1.0.0 (initial ratification)
- Modified principles:
  - Principle 1 -> I. Gameplay-First 60 FPS Feel
  - Principle 2 -> II. Procedural Stylized Low-Poly Visuals
  - Principle 3 -> III. Modular Decoupled Architecture
  - Principle 4 -> IV. Automated Verification & Visual Validation
  - Principle 5 -> V. Simplicity & Instant Playability
- Added sections:
  - Technical Constraints & Standards
  - Development Workflow & Quality Gates
  - Governance
- Removed sections: None
- Follow-up TODOs: None
-->

# Neon Runner 3D Constitution

## Core Principles

### I. Gameplay-First 60 FPS Feel

The core simulation MUST use frame-rate-independent delta-time integration with a strict per-step maximum clamp so tab switches or frame stalls never cause physics tunneling or unfair collisions. Lateral lane switches, jumps, and slides MUST respond immediately to player input and target a steady 60 FPS on integrated GPU hardware.

### II. Procedural Stylized Low-Poly Visuals

All MVP 3D geometry, neon materials, lighting, track segments, and particle effects MUST be procedurally generated in code so the game boots with zero external 3D asset files. Visuals MUST preserve high figure-ground contrast between the runner, track surface, hazards, and collectibles at all speeds.

### III. Modular Decoupled Architecture

Pure game state, movement and jump/slide physics rules, collision bounds, guaranteed-passable obstacle wave generation, and scoring MUST be isolated from Three.js scene management and browser DOM/audio I/O. This separation ensures all core gameplay invariants remain deterministic and unit-testable without a WebGL context.

### IV. Automated Verification & Visual Validation

Core gameplay logic—including lane bounds clamping, jump/slide state transitions, collision detection, guaranteed-passable wave spawning, progressive speed scaling, and score/high-score logic—MUST be covered by automated unit tests. Visual rendering, HUD layout, and interactive controls MUST also be verified in a real browser before completion.

### V. Simplicity & Instant Playability

The game MUST launch directly into an immediately playable single-player arcade loop with zero backend, zero login, and zero installation steps. Controls MUST be intuitive (keyboard and optional touch gestures) with a clear HUD and an under-1-second restart from Game Over.

## Technical Constraints & Standards

- **Technology Stack**: TypeScript (strict mode), Three.js, Vite, and Vitest for automated unit testing.
- **Performance Budget**: Must run smoothly on integrated GPUs (Intel UHD Graphics class) by reusing shared/pooled geometries and materials, avoiding per-frame heap allocations in the simulation and render hot loop, and capping renderer device pixel ratio at `<= 2`.
- **Persistence & Audio**: High-score persistence MUST use browser-local storage with graceful fallback to session-only tracking when storage is restricted. Synthesized arcade audio MUST be optional and include an accessible mute toggle.
- **MVP Scope Boundaries**: Single-player offline arcade loop only; multiplayer, user accounts, backend services, and external 3D asset pipelines are out of scope for v1.

## Development Workflow & Quality Gates

- **Spec-Driven Development**: Work MUST follow the Spec Kit sequence (`constitution` -> `specify` -> `clarify` -> `plan` -> `tasks` -> `implement`).
- **Release & Completion Gates**: Before marking implementation complete, strict TypeScript typechecking MUST pass, the automated unit test suite MUST pass, the production Vite build MUST succeed, and a live browser playtest MUST confirm rendering, HUD readability, responsive controls, and a clean console.

## Governance

This constitution supersedes ad-hoc design choices; any intentional exception MUST be explicitly documented and justified in the corresponding feature plan. Amendments follow semantic versioning (`MAJOR.MINOR.PATCH`): `MAJOR` for backward-incompatible principle removals or redefinitions, `MINOR` for new principles or materially expanded constraints, and `PATCH` for clarifications or non-semantic edits. Every amendment MUST update the version number, `Last Amended` date, and the Sync Impact Report.

**Version**: 1.0.0 | **Ratified**: 2026-12-21 | **Last Amended**: 2026-12-21
