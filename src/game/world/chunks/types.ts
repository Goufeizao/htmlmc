import type { BlockId } from '../blocks/blockRegistry';

export interface ChunkCoord {
  x: number;
  z: number;
}

export interface BlockPosition {
  x: number;
  y: number;
  z: number;
}

export interface Chunk {
  coord: ChunkCoord;
  blocks: Uint16Array;
  dirty: boolean;
  updatedAt: number;
}

export interface ChunkMeshData {
  key: string;
  positions: Float32Array;
  normals: Float32Array;
  uvs: Float32Array;
  colors: Float32Array;
  indices: Uint32Array;
}

export type BlockGetter = (x: number, y: number, z: number) => BlockId;
