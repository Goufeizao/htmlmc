import { Blocks, getBlockDef, isTransparentBlock } from '../blocks/blockRegistry';
import { CHUNK_HEIGHT, CHUNK_SIZE } from './constants';
import { chunkKey } from './coordinates';
import type { BlockGetter, Chunk, ChunkMeshData } from './types';

const ATLAS_COLUMNS = 4;
const ATLAS_ROWS = 2;

interface FaceDef {
  normal: readonly [number, number, number];
  corners: readonly (readonly [number, number, number])[];
}

const FACES: readonly FaceDef[] = [
  {
    normal: [0, 0, 1],
    corners: [
      [0, 0, 1],
      [1, 0, 1],
      [1, 1, 1],
      [0, 1, 1],
    ],
  },
  {
    normal: [0, 0, -1],
    corners: [
      [1, 0, 0],
      [0, 0, 0],
      [0, 1, 0],
      [1, 1, 0],
    ],
  },
  {
    normal: [1, 0, 0],
    corners: [
      [1, 0, 1],
      [1, 0, 0],
      [1, 1, 0],
      [1, 1, 1],
    ],
  },
  {
    normal: [-1, 0, 0],
    corners: [
      [0, 0, 0],
      [0, 0, 1],
      [0, 1, 1],
      [0, 1, 0],
    ],
  },
  {
    normal: [0, 1, 0],
    corners: [
      [0, 1, 1],
      [1, 1, 1],
      [1, 1, 0],
      [0, 1, 0],
    ],
  },
  {
    normal: [0, -1, 0],
    corners: [
      [0, 0, 0],
      [1, 0, 0],
      [1, 0, 1],
      [0, 0, 1],
    ],
  },
];

const FACE_UVS = [
  [0, 0],
  [1, 0],
  [1, 1],
  [0, 1],
] as const;

function pushUv(uvs: number[], tile: number, cornerIndex: number): void {
  const col = tile % ATLAS_COLUMNS;
  const row = Math.floor(tile / ATLAS_COLUMNS) % ATLAS_ROWS;
  const tileW = 1 / ATLAS_COLUMNS;
  const tileH = 1 / ATLAS_ROWS;
  const inset = 0.002;
  const [u, v] = FACE_UVS[cornerIndex];
  uvs.push(col * tileW + u * (tileW - inset * 2) + inset);
  uvs.push(1 - (row * tileH + (1 - v) * (tileH - inset * 2) + inset));
}

function hexToLinearRgb(hex: string): readonly [number, number, number] {
  const value = hex.replace('#', '').slice(0, 6);
  const int = Number.parseInt(value, 16);
  const r = ((int >> 16) & 255) / 255;
  const g = ((int >> 8) & 255) / 255;
  const b = (int & 255) / 255;
  return [r, g, b];
}

export function buildChunkMesh(chunk: Chunk, getBlock?: BlockGetter): ChunkMeshData {
  const positions: number[] = [];
  const normals: number[] = [];
  const uvs: number[] = [];
  const colors: number[] = [];
  const indices: number[] = [];

  const readBlock: BlockGetter =
    getBlock ??
    ((x, y, z) => {
      if (x < 0 || x >= CHUNK_SIZE || y < 0 || y >= CHUNK_HEIGHT || z < 0 || z >= CHUNK_SIZE) {
        return Blocks.Air;
      }

      return chunk.blocks[y * CHUNK_SIZE * CHUNK_SIZE + z * CHUNK_SIZE + x];
    });

  for (let y = 0; y < CHUNK_HEIGHT; y += 1) {
    for (let z = 0; z < CHUNK_SIZE; z += 1) {
      for (let x = 0; x < CHUNK_SIZE; x += 1) {
        const blockId = readBlock(x, y, z);
        if (blockId === Blocks.Air) {
          continue;
        }

        const block = getBlockDef(blockId);
        if (!block.solid && block.transparent) {
          continue;
        }

        for (const face of FACES) {
          const nx = x + face.normal[0];
          const ny = y + face.normal[1];
          const nz = z + face.normal[2];
          const neighbor = readBlock(nx, ny, nz);
          if (neighbor !== Blocks.Air && !isTransparentBlock(neighbor)) {
            continue;
          }

          const base = positions.length / 3;
          const color = hexToLinearRgb(block.texture.color);
          for (let i = 0; i < face.corners.length; i += 1) {
            const corner = face.corners[i];
            positions.push(
              chunk.coord.x * CHUNK_SIZE + x + corner[0],
              y + corner[1],
              chunk.coord.z * CHUNK_SIZE + z + corner[2],
            );
            normals.push(...face.normal);
            pushUv(uvs, block.texture.tile, i);
            colors.push(...color);
          }
          indices.push(base, base + 1, base + 2, base, base + 2, base + 3);
        }
      }
    }
  }

  return {
    key: chunkKey(chunk.coord),
    positions: new Float32Array(positions),
    normals: new Float32Array(normals),
    uvs: new Float32Array(uvs),
    colors: new Float32Array(colors),
    indices: new Uint32Array(indices),
  };
}
