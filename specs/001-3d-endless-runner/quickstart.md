# Quickstart & Validation Guide: Neon Runner 3D

**Feature**: [spec.md](./spec.md) | **Plan**: [plan.md](./plan.md)

## Prerequisites

- **Node.js** (v20+ recommended; verified on v26.15.0)
- **Windows PowerShell note**: Use `npm.cmd` and `npx.cmd` instead of `npm` / `npx` if script execution policy blocks `.ps1` shims.

## Setup & Verification Commands

```powershell
# 1. Install dependencies
npm.cmd install

# 2. Run strict TypeScript typecheck
npx.cmd tsc --noEmit

# 3. Run unit test suite (physics, collision, spawner, scoring, engine)
npm.cmd test

# 4. Build production bundle
npm.cmd run build

# 5. Start local dev server for browser playtesting
npx.cmd vite --port 5173 --strictPort
```

## End-to-End Validation Scenarios

1. **Title Screen & Instant Start**: Open `http://localhost:5173`. Confirm the 3D neon corridor and runner render behind the Title overlay with zero console errors. Click **PLAY** (or press `Space`/`Enter`) and verify gameplay starts immediately.
2. **Controls & Dodging**: Press `ArrowLeft`/`ArrowRight` (or `A`/`D`) to switch across the 3 lanes; press `Space`/`W`/`ArrowUp` to jump over low barriers; press `S`/`ArrowDown` to slide under overhead gates (and fast-fall from mid-air).
3. **Orbs, Score & Personal Best**: Observe live HUD counters (`Score`, `Orbs`, `Speed`, `Best`) incrementing during the run. Collide with an obstacle to verify Game Over overlay, then reload the page and confirm `Best` persists.
4. **Instant Restart**: Click **PLAY AGAIN** (or press `Space`/`Enter`) on Game Over and confirm the run resets cleanly in under 1 second.
5. **Pause & Mute**: Press `P` or `Esc` (or click Pause) to freeze simulation and show Resume; press `M` (or click Mute) to toggle audio state.
