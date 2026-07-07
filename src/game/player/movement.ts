import { isSolidBlock } from '../world/blocks/blockRegistry';
import type { VoxelWorld } from '../world/chunks/worldStore';

export interface PlayerBody {
  x: number;
  y: number;
  z: number;
}

export interface PlayerVelocity {
  x: number;
  y: number;
  z: number;
}

export const PLAYER_HEIGHT = 1.74;
export const PLAYER_EYE_HEIGHT = 1.58;
export const PLAYER_HALF_WIDTH = 0.32;

export function isPlayerColliding(world: VoxelWorld, body: PlayerBody): boolean {
  const minX = Math.floor(body.x - PLAYER_HALF_WIDTH);
  const maxX = Math.floor(body.x + PLAYER_HALF_WIDTH);
  const minY = Math.floor(body.y);
  const maxY = Math.floor(body.y + PLAYER_HEIGHT);
  const minZ = Math.floor(body.z - PLAYER_HALF_WIDTH);
  const maxZ = Math.floor(body.z + PLAYER_HALF_WIDTH);

  for (let y = minY; y <= maxY; y += 1) {
    for (let z = minZ; z <= maxZ; z += 1) {
      for (let x = minX; x <= maxX; x += 1) {
        if (isSolidBlock(world.getBlock(x, y, z))) {
          return true;
        }
      }
    }
  }

  return body.y < 1;
}

export function moveWithVoxelCollision(
  world: VoxelWorld,
  body: PlayerBody,
  velocity: PlayerVelocity,
  deltaSeconds: number,
): { body: PlayerBody; velocity: PlayerVelocity; grounded: boolean } {
  const nextBody = { ...body };
  const nextVelocity = { ...velocity };
  let grounded = false;

  nextBody.x += velocity.x * deltaSeconds;
  if (isPlayerColliding(world, nextBody)) {
    nextBody.x = body.x;
    nextVelocity.x = 0;
  }

  nextBody.z += velocity.z * deltaSeconds;
  if (isPlayerColliding(world, nextBody)) {
    nextBody.z = body.z;
    nextVelocity.z = 0;
  }

  nextBody.y += velocity.y * deltaSeconds;
  if (isPlayerColliding(world, nextBody)) {
    if (velocity.y < 0) {
      grounded = true;
    }
    nextBody.y = body.y;
    nextVelocity.y = 0;
  }

  return { body: nextBody, velocity: nextVelocity, grounded };
}
