import { Blocks, type BlockId } from '../blocks/blockRegistry';
import { CHUNK_HEIGHT } from './constants';
import { chunkKey, worldToChunk, worldToLocal } from './coordinates';
import { getLocalBlock, setLocalBlock } from './chunk';
import type { BlockPosition, Chunk, ChunkCoord } from './types';

export class VoxelWorld {
  private readonly chunks = new Map<string, Chunk>();

  applyChunk(chunk: Chunk): void {
    this.chunks.set(chunkKey(chunk.coord), chunk);
  }

  getChunk(coord: ChunkCoord): Chunk | undefined {
    return this.chunks.get(chunkKey(coord));
  }

  getLoadedChunks(): Chunk[] {
    return [...this.chunks.values()];
  }

  get loadedChunkCount(): number {
    return this.chunks.size;
  }

  getBlock(x: number, y: number, z: number): BlockId {
    if (y < 0 || y >= CHUNK_HEIGHT) {
      return Blocks.Air;
    }

    const coord = worldToChunk(x, z);
    const chunk = this.getChunk(coord);
    if (!chunk) {
      return Blocks.Air;
    }

    const local = worldToLocal({ x, y, z });
    return getLocalBlock(chunk, local.x, local.y, local.z);
  }

  setBlock(position: BlockPosition, blockId: BlockId): Chunk | undefined {
    if (position.y < 0 || position.y >= CHUNK_HEIGHT) {
      return undefined;
    }

    const coord = worldToChunk(position.x, position.z);
    const chunk = this.getChunk(coord);
    if (!chunk) {
      return undefined;
    }

    const local = worldToLocal(position);
    return setLocalBlock(chunk, local.x, local.y, local.z, blockId) ? chunk : undefined;
  }
}
