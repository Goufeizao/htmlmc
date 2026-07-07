import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildChunkMesh } from '../game/world/chunks/mesher';
import { DEFAULT_RENDER_DISTANCE } from '../game/world/chunks/constants';
import { chunkKey, parseChunkKey } from '../game/world/chunks/coordinates';
import type { Chunk, ChunkCoord, ChunkMeshData } from '../game/world/chunks/types';
import type { WorldWorkerRequest, WorldWorkerResponse } from '../game/world/chunks/workerProtocol';
import { VoxelWorld } from '../game/world/chunks/worldStore';
import { generateChunk } from '../game/world/generation/terrain';
import { loadChunk, saveChunk } from '../game/world/persistence/worldDb';

interface UseChunkMeshesOptions {
  seed: number;
  worldName: string;
  onStats: (chunkCount: number, meshFaces: number) => void;
}

export interface ChunkMeshController {
  world: VoxelWorld;
  meshes: ChunkMeshData[];
  rebuildChunk: (chunk: Chunk) => void;
  saveDirtyChunk: (chunk: Chunk) => Promise<void>;
}

function initialCoords(radius: number): ChunkCoord[] {
  const coords: ChunkCoord[] = [];
  for (let z = -radius; z <= radius; z += 1) {
    for (let x = -radius; x <= radius; x += 1) {
      coords.push({ x, z });
    }
  }
  return coords.sort((a, b) => Math.hypot(a.x, a.z) - Math.hypot(b.x, b.z));
}

function cloneMeshMap(map: Map<string, ChunkMeshData>): ChunkMeshData[] {
  return [...map.values()];
}

export function useChunkMeshes({
  seed,
  worldName,
  onStats,
}: UseChunkMeshesOptions): ChunkMeshController {
  const worldRef = useRef(new VoxelWorld());
  const meshMapRef = useRef(new Map<string, ChunkMeshData>());
  const [meshes, setMeshes] = useState<ChunkMeshData[]>([]);
  const requestedRef = useRef(new Set<string>());
  const coords = useMemo(() => initialCoords(DEFAULT_RENDER_DISTANCE), []);

  const publishStats = useCallback(() => {
    const faceCount = [...meshMapRef.current.values()].reduce(
      (sum, mesh) => sum + mesh.indices.length / 6,
      0,
    );
    onStats(worldRef.current.loadedChunkCount, faceCount);
  }, [onStats]);

  const applyChunk = useCallback(
    (chunk: Chunk, meshData?: ChunkMeshData) => {
      worldRef.current.applyChunk(chunk);
      const mesh = meshData ?? buildChunkMesh(chunk);
      meshMapRef.current.set(chunkKey(chunk.coord), mesh);
      setMeshes(cloneMeshMap(meshMapRef.current));
      publishStats();
    },
    [publishStats],
  );

  const rebuildChunk = useCallback(
    (chunk: Chunk) => {
      applyChunk(chunk, buildChunkMesh(chunk));
    },
    [applyChunk],
  );

  const saveDirtyChunk = useCallback(
    async (chunk: Chunk) => {
      await saveChunk(worldName, chunk);
      chunk.dirty = false;
    },
    [worldName],
  );

  useEffect(() => {
    const worker = new Worker(new URL('../workers/worldWorker.ts', import.meta.url), {
      type: 'module',
    });

    worker.onmessage = (event: MessageEvent<WorldWorkerResponse>) => {
      if (event.data.type === 'chunkReady') {
        applyChunk(event.data.chunk, event.data.meshData);
      }
    };

    const requestCoord = async (coord: ChunkCoord) => {
      const key = chunkKey(coord);
      if (requestedRef.current.has(key)) {
        return;
      }
      requestedRef.current.add(key);

      const persisted = await loadChunk(worldName, coord);
      if (persisted) {
        applyChunk(persisted);
        return;
      }

      const request: WorldWorkerRequest = { type: 'requestChunk', seed, coord };
      worker.postMessage(request);
    };

    for (const coord of coords) {
      void requestCoord(coord);
    }

    const fallback = window.setTimeout(() => {
      if (worldRef.current.loadedChunkCount > 0) {
        return;
      }

      for (const key of requestedRef.current) {
        const coord = parseChunkKey(key);
        applyChunk(generateChunk(seed, coord));
      }
    }, 1200);

    return () => {
      window.clearTimeout(fallback);
      worker.terminate();
    };
  }, [applyChunk, coords, seed, worldName]);

  return {
    world: worldRef.current,
    meshes,
    rebuildChunk,
    saveDirtyChunk,
  };
}
