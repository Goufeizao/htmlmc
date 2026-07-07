import { openDB, type DBSchema } from 'idb';
import { createChunk } from '../chunks/chunk';
import { chunkKey } from '../chunks/coordinates';
import type { Chunk, ChunkCoord } from '../chunks/types';

const DB_NAME = 'voxel-survival-web';
const DB_VERSION = 1;
const CHUNK_STORE = 'chunks';

interface StoredChunk {
  id: string;
  worldName: string;
  key: string;
  coord: ChunkCoord;
  version: number;
  blocks: ArrayBuffer;
  updatedAt: number;
}

interface VoxelDb extends DBSchema {
  chunks: {
    key: string;
    value: StoredChunk;
    indexes: {
      'by-world': string;
    };
  };
}

function chunkId(worldName: string, coord: ChunkCoord): string {
  return `${worldName}:${chunkKey(coord)}`;
}

async function getDb() {
  return openDB<VoxelDb>(DB_NAME, DB_VERSION, {
    upgrade(db) {
      const store = db.createObjectStore(CHUNK_STORE, { keyPath: 'id' });
      store.createIndex('by-world', 'worldName');
    },
  });
}

export async function saveChunk(worldName: string, chunk: Chunk): Promise<void> {
  const db = await getDb();
  const blocks = chunk.blocks.buffer.slice(
    chunk.blocks.byteOffset,
    chunk.blocks.byteOffset + chunk.blocks.byteLength,
  );
  await db.put(CHUNK_STORE, {
    id: chunkId(worldName, chunk.coord),
    worldName,
    key: chunkKey(chunk.coord),
    coord: chunk.coord,
    version: 1,
    blocks,
    updatedAt: Date.now(),
  });
}

export async function loadChunk(worldName: string, coord: ChunkCoord): Promise<Chunk | undefined> {
  const db = await getDb();
  const stored = await db.get(CHUNK_STORE, chunkId(worldName, coord));
  if (!stored) {
    return undefined;
  }

  const chunk = createChunk(stored.coord);
  chunk.blocks = new Uint16Array(stored.blocks);
  chunk.dirty = false;
  chunk.updatedAt = stored.updatedAt;
  return chunk;
}

export async function clearWorld(worldName: string): Promise<void> {
  const db = await getDb();
  const tx = db.transaction(CHUNK_STORE, 'readwrite');
  const index = tx.store.index('by-world');
  for await (const cursor of index.iterate(worldName)) {
    await cursor.delete();
  }
  await tx.done;
}
