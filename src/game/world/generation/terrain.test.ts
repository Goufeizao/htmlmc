import { describe, expect, it } from 'vitest';
import { CHUNK_VOLUME } from '../chunks/constants';
import { generateChunk, terrainHeight } from './terrain';

describe('terrain generation', () => {
  it('is deterministic for the same seed and coordinates', () => {
    const a = generateChunk(1234, { x: -1, z: 2 });
    const b = generateChunk(1234, { x: -1, z: 2 });
    expect(a.blocks).toEqual(b.blocks);
  });

  it('changes when the seed changes', () => {
    const a = terrainHeight(11, 8, 8);
    const b = terrainHeight(12, 8, 8);
    expect(a).not.toBe(b);
  });

  it('creates a fixed-size chunk buffer', () => {
    expect(generateChunk(7, { x: 0, z: 0 }).blocks.length).toBe(CHUNK_VOLUME);
  });
});
