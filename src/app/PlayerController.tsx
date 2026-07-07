import { useEffect, useMemo, useRef } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { raycastVoxel } from '../game/interactions/voxelRaycast';
import {
  moveWithVoxelCollision,
  PLAYER_EYE_HEIGHT,
  type PlayerBody,
  type PlayerVelocity,
} from '../game/player/movement';
import { Blocks, getBlockDef } from '../game/world/blocks/blockRegistry';
import type { Chunk } from '../game/world/chunks/types';
import type { VoxelWorld } from '../game/world/chunks/worldStore';
import { useGameStore } from '../game/state/useGameStore';

interface PlayerControllerProps {
  world: VoxelWorld;
  rebuildChunk: (chunk: Chunk) => void;
  saveDirtyChunk: (chunk: Chunk) => Promise<void>;
}

const GRAVITY = -22;
const WALK_SPEED = 5.2;
const SPRINT_SPEED = 7.2;
const JUMP_SPEED = 8.4;
const LOOK_SENSITIVITY = 0.0023;
const REACH = 6;

function directionFromCamera(camera: THREE.Camera): THREE.Vector3 {
  const direction = new THREE.Vector3();
  camera.getWorldDirection(direction);
  return direction.normalize();
}

export function PlayerController({ world, rebuildChunk, saveDirtyChunk }: PlayerControllerProps) {
  const { camera } = useThree();
  const keys = useRef(new Set<string>());
  const body = useRef<PlayerBody>({ x: 8, y: 42, z: 8 });
  const velocity = useRef<PlayerVelocity>({ x: 0, y: 0, z: 0 });
  const yaw = useRef(-Math.PI / 4);
  const pitch = useRef(-0.12);
  const grounded = useRef(false);
  const fpsAccumulator = useRef({ time: 0, frames: 0 });
  const physics = useMemo(
    () =>
      import('../game/physics/rapier').then(({ createPhysicsRuntime }) => createPhysicsRuntime()),
    [],
  );

  useEffect(() => {
    let runtime: Awaited<typeof physics> | undefined;
    void physics.then((value) => {
      runtime = value;
    });
    return () => runtime?.dispose();
  }, [physics]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      keys.current.add(event.code);
      if (/^Digit[1-6]$/.test(event.code)) {
        useGameStore.getState().selectSlot(Number(event.code.replace('Digit', '')) - 1);
      }
    };
    const onKeyUp = (event: KeyboardEvent) => {
      keys.current.delete(event.code);
    };
    const onMouseMove = (event: MouseEvent) => {
      if (document.pointerLockElement === null) {
        return;
      }
      yaw.current -= event.movementX * LOOK_SENSITIVITY;
      pitch.current = Math.max(
        -Math.PI / 2 + 0.05,
        Math.min(Math.PI / 2 - 0.05, pitch.current - event.movementY * LOOK_SENSITIVITY),
      );
    };
    const onMouseDown = (event: MouseEvent) => {
      const target = useGameStore.getState().target;
      if (!target) {
        return;
      }

      if (event.button === 0) {
        const changed = world.setBlock(target.position, Blocks.Air);
        if (changed) {
          rebuildChunk(changed);
          void saveDirtyChunk(changed);
          useGameStore.getState().addBlock(target.blockId);
          useGameStore.getState().setNotice(`${getBlockDef(target.blockId).name} +1`);
        }
      }

      if (event.button === 2) {
        event.preventDefault();
        const blockId = useGameStore.getState().consumeSelectedBlock();
        if (!blockId) {
          return;
        }
        const changed = world.setBlock(target.previous, blockId);
        if (changed) {
          rebuildChunk(changed);
          void saveDirtyChunk(changed);
          useGameStore.getState().setNotice(getBlockDef(blockId).name);
        } else {
          useGameStore.getState().addBlock(blockId);
        }
      }
    };
    const onContextMenu = (event: MouseEvent) => event.preventDefault();

    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('mousemove', onMouseMove);
    window.addEventListener('mousedown', onMouseDown);
    window.addEventListener('contextmenu', onContextMenu);
    return () => {
      window.removeEventListener('keydown', onKeyDown);
      window.removeEventListener('keyup', onKeyUp);
      window.removeEventListener('mousemove', onMouseMove);
      window.removeEventListener('mousedown', onMouseDown);
      window.removeEventListener('contextmenu', onContextMenu);
    };
  }, [rebuildChunk, saveDirtyChunk, world]);

  useFrame((_, rawDelta) => {
    const delta = Math.min(0.05, rawDelta);
    const inputZ = (keys.current.has('KeyW') ? 1 : 0) - (keys.current.has('KeyS') ? 1 : 0);
    const inputX = (keys.current.has('KeyD') ? 1 : 0) - (keys.current.has('KeyA') ? 1 : 0);
    const moving = inputX !== 0 || inputZ !== 0;
    const speed = keys.current.has('ShiftLeft') ? SPRINT_SPEED : WALK_SPEED;
    const forward = new THREE.Vector3(Math.sin(yaw.current), 0, Math.cos(yaw.current));
    const right = new THREE.Vector3(forward.z, 0, -forward.x);
    const desired = new THREE.Vector3()
      .addScaledVector(forward, inputZ)
      .addScaledVector(right, inputX);

    if (desired.lengthSq() > 0) {
      desired.normalize().multiplyScalar(speed);
    }

    velocity.current.x = THREE.MathUtils.lerp(velocity.current.x, desired.x, 0.28);
    velocity.current.z = THREE.MathUtils.lerp(velocity.current.z, desired.z, 0.28);
    velocity.current.y += GRAVITY * delta;

    if (keys.current.has('Space') && grounded.current) {
      velocity.current.y = JUMP_SPEED;
      grounded.current = false;
    }

    const movement = moveWithVoxelCollision(world, body.current, velocity.current, delta);
    body.current = movement.body;
    velocity.current = movement.velocity;
    grounded.current = movement.grounded;

    if (body.current.y < -8 || useGameStore.getState().survival.health <= 0) {
      body.current = { x: 8, y: 42, z: 8 };
      velocity.current = { x: 0, y: 0, z: 0 };
      useGameStore.getState().damage(8);
    }

    camera.position.set(body.current.x, body.current.y + PLAYER_EYE_HEIGHT, body.current.z);
    camera.rotation.order = 'YXZ';
    camera.rotation.y = yaw.current;
    camera.rotation.x = pitch.current;

    const direction = directionFromCamera(camera);
    const hit = raycastVoxel(camera.position, direction, REACH, (x, y, z) => world.getBlock(x, y, z));
    useGameStore.getState().setTarget(
      hit
        ? {
            position: hit.position,
            previous: hit.previous,
            blockId: hit.blockId,
          }
        : undefined,
    );

    void physics.then((runtime) => runtime.step(delta));
    useGameStore.getState().tick(delta, moving);
    useGameStore.getState().setPlayer({
      position: [body.current.x, body.current.y, body.current.z],
      velocity: [velocity.current.x, velocity.current.y, velocity.current.z],
      grounded: grounded.current,
    });

    fpsAccumulator.current.time += delta;
    fpsAccumulator.current.frames += 1;
    if (fpsAccumulator.current.time >= 0.5) {
      useGameStore
        .getState()
        .setDebug({ fps: Math.round(fpsAccumulator.current.frames / fpsAccumulator.current.time) });
      fpsAccumulator.current = { time: 0, frames: 0 };
    }
  });

  return null;
}
