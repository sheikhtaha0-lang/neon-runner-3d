# Research & Technical Decisions: Neon Runner 3D

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md) | **Date**: 2026-12-21

## Decision 1: 3D Rendering & Build Toolchain

- **Decision**: Use **Three.js** with **TypeScript (strict mode)** and **Vite**.
- **Rationale**: Zero-install instant browser playability, first-class TypeScript definitions (`@types/three`), fast HMR during development, and compact ES-module production bundles. Three.js gives direct control over low-poly procedural geometry, emissive materials, fog, and camera framing without heavyweight engine overhead.
- **Alternatives Considered**:
  - *Babylon.js*: Feature-rich, but larger bundle footprint and heavier runtime abstraction than needed for a focused 3-lane arcade runner.
  - *Canvas 2D / Pseudo-3D*: Lighter, but lacks true 3D perspective, lighting, and depth cues required for a 3D endless runner.

## Decision 2: Decoupled Pure Simulation Architecture & Unit Testing

- **Decision**: Isolate all game rules, physics integration, collision math, wave spawning, scoring, and state machine transitions in `src/core/` with zero Three.js or DOM imports, tested via **Vitest**.
- **Rationale**: Directly satisfies Constitution Principles III & IV. Pure TypeScript simulation runs deterministically in Node under Vitest without needing a WebGL context, enabling fast, exhaustive verification of lane clamping, jump/slide arcs, AABB collisions, `MAX_DT` clamping, and 2,000+ generated obstacle waves.
- **Alternatives Considered**:
  - *Coupling physics directly to Three.js `Object3D` transforms*: Harder to unit-test without mocking WebGL/DOM and risks mixing rendering frame rates with gameplay invariants.

## Decision 3: Integrated GPU Performance & Procedural Visuals

- **Decision**: Use pooled/shared `BufferGeometry` and `MeshStandardMaterial` / `MeshBasicMaterial` instances, a single procedural 256×256 neon grid `CanvasTexture` for the track floor, a fixed-size pooled particle system, and cap `renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))`.
- **Rationale**: Target hardware includes integrated GPUs (`Intel(R) UHD Graphics`). Avoiding per-frame heap allocations, shader recompilations, and external asset downloads ensures 60 FPS stability and sub-second startup/restart.
- **Alternatives Considered**:
  - *Per-wave mesh allocation & post-processing bloom passes*: Excessive draw calls and fill-rate pressure on integrated GPUs; emissive materials + exponential fog + additive halo accents achieve strong neon contrast at a fraction of the GPU cost.

## Decision 4: Procedural Audio & Resilient Local Persistence

- **Decision**: Synthesize arcade sound effects (`lane`, `jump`, `slide`, `orb`, `crash`) using the browser **Web Audio API** unlocked lazily on first user gesture, and persist `PlayerRecord` (`bestScore`, `muted`) via a `try/catch`-guarded `localStorage` adapter with an in-memory fallback.
- **Rationale**: Zero external audio file dependencies, instant playback, and error-free operation even in privacy-restricted browser contexts where `localStorage` or autoplay is blocked.
- **Alternatives Considered**:
  - *External MP3/WAV assets*: Adds network requests and loading latency for simple arcade cues.
