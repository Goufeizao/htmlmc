import { Blocks, type BlockId } from '../blocks/blockRegistry';
import { CHUNK_VOLUME } from './constants';
import { isInsideChunk, localToIndex } from './coordinates';
import type { Chunk, ChunkCoord } from './types';

export function createChunk(coord: ChunkCoord, fill: BlockId = Blocks.Air): Chunk {
  const blocks = new Uint16Array(CHUNK_VOLUME);
  if (fill !== Blocks.Air) {
    blocks.fill(fill);
  }

  return {
    coord,
    blocks,
    dirty: false,
    updatedAt: Date.now(),
  };
}

export function cloneChunk(chunk: Chunk): Chunk {
  return {
    coord: { ...chunk.coord },
    blocks: new Uint16Array(chunk.blocks),
    dirty: chunk.dirty,
    updatedAt: chunk.updatedAt,
  };
}

export function getLocalBlock(chunk: Chunk, x: number, y: number, z: number): BlockId {
  if (!isInsideChunk(x, y, z)) {
    return Blocks.Air;
  }

  return chunk.blocks[localToIndex(x, y, z)];
}

export function setLocalBlock(chunk: Chunk, x: number, y: number, z: number, id: BlockId): boolean {
  if (!isInsideChunk(x, y, z)) {
    return false;
  }

  const index = localToIndex(x, y, z);
  if (chunk.blocks[index] === id) {
    return false;
  }

  chunk.blocks[index] = id;
  chunk.dirty = true;
  chunk.updatedAt = Date.now();
  return true;
}
