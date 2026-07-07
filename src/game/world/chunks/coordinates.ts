import { CHUNK_HEIGHT, CHUNK_SIZE } from './constants';
import type { BlockPosition, ChunkCoord } from './types';

export function floorDiv(value: number, divisor: number): number {
  return Math.floor(value / divisor);
}

export function positiveModulo(value: number, divisor: number): number {
  return ((value % divisor) + divisor) % divisor;
}

export function chunkKey(coord: ChunkCoord): string {
  return `${coord.x},${coord.z}`;
}

export function parseChunkKey(key: string): ChunkCoord {
  const [x, z] = key.split(',').map(Number);
  return { x, z };
}

export function worldToChunk(x: number, z: number): ChunkCoord {
  return {
    x: floorDiv(x, CHUNK_SIZE),
    z: floorDiv(z, CHUNK_SIZE),
  };
}

export function worldToLocal(position: BlockPosition): BlockPosition {
  return {
    x: positiveModulo(position.x, CHUNK_SIZE),
    y: position.y,
    z: positiveModulo(position.z, CHUNK_SIZE),
  };
}

export function localToIndex(x: number, y: number, z: number): number {
  return y * CHUNK_SIZE * CHUNK_SIZE + z * CHUNK_SIZE + x;
}

export function isInsideChunk(x: number, y: number, z: number): boolean {
  return x >= 0 && x < CHUNK_SIZE && y >= 0 && y < CHUNK_HEIGHT && z >= 0 && z < CHUNK_SIZE;
}

export function chunkOrigin(coord: ChunkCoord): BlockPosition {
  return {
    x: coord.x * CHUNK_SIZE,
    y: 0,
    z: coord.z * CHUNK_SIZE,
  };
}
