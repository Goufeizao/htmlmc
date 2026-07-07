# Voxel Survival Web

原创网页端体素沙盒生存 MVP。项目使用 Vite、React、TypeScript、React Three Fiber、Three.js、Zustand、Rapier、IndexedDB 和 Web Worker，实现单人第一人称体素世界。

## Features

- Seeded voxel terrain with chunk generation and worker-based meshing.
- Batched `BufferGeometry` chunk rendering with original pixel-style texture atlas.
- First-person keyboard/mouse movement, jumping, voxel collision, and pointer lock.
- DDA voxel raycast for block breaking and placement.
- Survival HUD with health, hunger, day cycle, hotbar, save, and reset controls.
- IndexedDB chunk persistence for local single-player saves.
- Vitest unit tests and Playwright browser smoke test.

## Commands

```powershell
pnpm install
pnpm dev
pnpm test
pnpm lint
pnpm build
pnpm e2e
```

## Project Structure

```text
src/app                 React app shell and scene wiring
src/game/world          Blocks, chunks, terrain, meshing, persistence
src/game/player         Movement and inventory
src/game/interactions   Voxel raycast and block actions
src/game/render         Materials and chunk mesh component
src/game/survival       Health, hunger, day cycle
src/workers             World generation worker
src/ui                  HUD
e2e                     Playwright browser tests
docs                    Implementation checklist
```

## Notes

This is an original voxel sandbox prototype and does not use Minecraft names, assets, or proprietary content.
