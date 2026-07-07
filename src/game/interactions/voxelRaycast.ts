import { Blocks, isSolidBlock, type BlockId } from '../world/blocks/blockRegistry';
import type { BlockPosition } from '../world/chunks/types';

export interface Vec3Like {
  x: number;
  y: number;
  z: number;
}

export interface VoxelHit {
  position: BlockPosition;
  normal: BlockPosition;
  previous: BlockPosition;
  blockId: BlockId;
  distance: number;
}

function intBound(origin: number, direction: number): number {
  if (direction === 0) {
    return Number.POSITIVE_INFINITY;
  }

  const nextBoundary = direction > 0 ? Math.floor(origin) + 1 : Math.ceil(origin) - 1;
  return (nextBoundary - origin) / direction;
}

export function raycastVoxel(
  origin: Vec3Like,
  direction: Vec3Like,
  maxDistance: number,
  getBlock: (x: number, y: number, z: number) => BlockId,
): VoxelHit | undefined {
  const length = Math.hypot(direction.x, direction.y, direction.z);
  if (length === 0) {
    return undefined;
  }

  const dir = {
    x: direction.x / length,
    y: direction.y / length,
    z: direction.z / length,
  };

  let x = Math.floor(origin.x);
  let y = Math.floor(origin.y);
  let z = Math.floor(origin.z);
  const stepX = dir.x > 0 ? 1 : -1;
  const stepY = dir.y > 0 ? 1 : -1;
  const stepZ = dir.z > 0 ? 1 : -1;
  const tDeltaX = dir.x === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / dir.x);
  const tDeltaY = dir.y === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / dir.y);
  const tDeltaZ = dir.z === 0 ? Number.POSITIVE_INFINITY : Math.abs(1 / dir.z);
  let tMaxX = intBound(origin.x, dir.x);
  let tMaxY = intBound(origin.y, dir.y);
  let tMaxZ = intBound(origin.z, dir.z);
  let normal: BlockPosition = { x: 0, y: 0, z: 0 };
  let distance = 0;

  while (distance <= maxDistance) {
    const blockId = getBlock(x, y, z);
    if (blockId !== Blocks.Air && isSolidBlock(blockId)) {
      return {
        position: { x, y, z },
        normal,
        previous: { x: x + normal.x, y: y + normal.y, z: z + normal.z },
        blockId,
        distance,
      };
    }

    if (tMaxX < tMaxY && tMaxX < tMaxZ) {
      x += stepX;
      distance = tMaxX;
      tMaxX += tDeltaX;
      normal = { x: -stepX, y: 0, z: 0 };
    } else if (tMaxY < tMaxZ) {
      y += stepY;
      distance = tMaxY;
      tMaxY += tDeltaY;
      normal = { x: 0, y: -stepY, z: 0 };
    } else {
      z += stepZ;
      distance = tMaxZ;
      tMaxZ += tDeltaZ;
      normal = { x: 0, y: 0, z: -stepZ };
    }
  }

  return undefined;
}
