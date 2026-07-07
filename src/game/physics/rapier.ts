import * as RAPIER from '@dimforge/rapier3d';

export interface PhysicsRuntime {
  world: RAPIER.World;
  step: (deltaSeconds: number) => void;
  dispose: () => void;
}

export function createPhysicsRuntime(): PhysicsRuntime {
  const world = new RAPIER.World({ x: 0, y: -22, z: 0 });
  world.timestep = 1 / 60;

  return {
    world,
    step: (deltaSeconds: number) => {
      world.timestep = Math.min(1 / 30, Math.max(1 / 120, deltaSeconds));
      world.step();
    },
    dispose: () => world.free(),
  };
}
