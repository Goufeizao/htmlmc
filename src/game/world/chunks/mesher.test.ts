import { describe, expect, it } from 'vitest';
import { Blocks } from '../blocks/blockRegistry';
import { createChunk } from './chunk';
import { buildChunkMesh } from './mesher';

describe('chunk mesher', () => {
  it('creates six faces for one isolated solid block', () => {
    const chunk = createChunk({ x: 0, z: 0 });
    chunk.blocks[0] = Blocks.Stone;
    const mesh = buildChunkMesh(chunk);
    expect(mesh.positions.length / 3).toBe(24);
    expect(mesh.indices.length / 6).toBe(6);
  });

  it('removes the shared face between adjacent opaque blocks', () => {
    const chunk = createChunk({ x: 0, z: 0 });
    chunk.blocks[0] = Blocks.Stone;
    chunk.blocks[1] = Blocks.Stone;
    const mesh = buildChunkMesh(chunk);
    expect(mesh.indices.length / 6).toBe(10);
  });
});
