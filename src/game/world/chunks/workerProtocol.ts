import type { Chunk, ChunkCoord, ChunkMeshData } from './types';

export interface ChunkRequestMessage {
  type: 'requestChunk';
  seed: number;
  coord: ChunkCoord;
}

export interface ChunkReadyMessage {
  type: 'chunkReady';
  chunk: Chunk;
  meshData: ChunkMeshData;
}

export interface WorkerErrorMessage {
  type: 'workerError';
  message: string;
}

export type WorldWorkerRequest = ChunkRequestMessage;
export type WorldWorkerResponse = ChunkReadyMessage | WorkerErrorMessage;
