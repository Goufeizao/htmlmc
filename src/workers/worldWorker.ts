import { buildChunkMesh } from '../game/world/chunks/mesher';
import type { WorldWorkerRequest, WorldWorkerResponse } from '../game/world/chunks/workerProtocol';
import { generateChunk } from '../game/world/generation/terrain';

const ctx = self as DedicatedWorkerGlobalScope;

ctx.onmessage = (event: MessageEvent<WorldWorkerRequest>) => {
  try {
    if (event.data.type === 'requestChunk') {
      const chunk = generateChunk(event.data.seed, event.data.coord);
      const meshData = buildChunkMesh(chunk);
      const response: WorldWorkerResponse = {
        type: 'chunkReady',
        chunk,
        meshData,
      };
      ctx.postMessage(response, [
        chunk.blocks.buffer,
        meshData.positions.buffer,
        meshData.normals.buffer,
        meshData.uvs.buffer,
        meshData.colors.buffer,
        meshData.indices.buffer,
      ]);
    }
  } catch (error) {
    const response: WorldWorkerResponse = {
      type: 'workerError',
      message: error instanceof Error ? error.message : 'Unknown worker error',
    };
    ctx.postMessage(response);
  }
};
