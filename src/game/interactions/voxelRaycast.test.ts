import { describe, expect, it } from 'vitest';
import { Blocks } from '../world/blocks/blockRegistry';
import { raycastVoxel } from './voxelRaycast';

describe('voxel raycast', () => {
  it('hits the first solid block along the ray', () => {
    const hit = raycastVoxel(
      { x: 0.5, y: 2.5, z: 0.5 },
      { x: 1, y: 0, z: 0 },
      10,
      (x, y, z) => (x === 3 && y === 2 && z === 0 ? Blocks.Stone : Blocks.Air),
    );

    expect(hit?.position).toEqual({ x: 3, y: 2, z: 0 });
    expect(hit?.previous).toEqual({ x: 2, y: 2, z: 0 });
    expect(hit?.normal).toEqual({ x: -1, y: 0, z: 0 });
  });

  it('returns undefined when no solid block is in reach', () => {
    expect(
      raycastVoxel({ x: 0, y: 0, z: 0 }, { x: 0, y: 1, z: 0 }, 3, () => Blocks.Air),
    ).toBeUndefined();
  });
});
