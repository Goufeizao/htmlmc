# Voxel Survival Web Checklist

## MVP Status

- [x] Vite + React + TypeScript single-package app.
- [x] Three.js + React Three Fiber scene with batched chunk geometry.
- [x] Original block registry and generated texture atlas.
- [x] Fixed-size `16 x 64 x 16` chunks backed by `Uint16Array`.
- [x] Seeded terrain generation and worker-based chunk meshing.
- [x] Desktop keyboard/mouse first-person controller with voxel collision.
- [x] DDA voxel raycast for block break/place.
- [x] Survival HUD with health, hunger, and day progress.
- [x] IndexedDB chunk persistence through `idb`.
- [x] Vitest unit tests for core algorithms.
- [x] Playwright browser smoke test.

## Deferred

- [ ] Full Rapier character controller integration for dynamic actors.
- [ ] Crafting, hostile AI, multiplayer, server authority, redstone-like systems.
- [ ] Mobile touch controls.
