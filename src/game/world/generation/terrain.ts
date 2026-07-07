import { Blocks } from '../blocks/blockRegistry';
import { CHUNK_HEIGHT, CHUNK_SIZE, SEA_LEVEL } from '../chunks/constants';
import { createChunk } from '../chunks/chunk';
import type { Chunk, ChunkCoord } from '../chunks/types';

function hash2d(seed: number, x: number, z: number): number {
  let value = Math.imul(x, 374761393) + Math.imul(z, 668265263) + Math.imul(seed, 982451653);
  value = (value ^ (value >>> 13)) >>> 0;
  value = Math.imul(value, 1274126177) >>> 0;
  return ((value ^ (value >>> 16)) >>> 0) / 0xffffffff;
}

function smoothstep(value: number): number {
  return value * value * (3 - 2 * value);
}

function lerp(a: number, b: number, t: number): number {
  return a + (b - a) * t;
}

function valueNoise(seed: number, x: number, z: number, scale: number): number {
  const sx = x / scale;
  const sz = z / scale;
  const x0 = Math.floor(sx);
  const z0 = Math.floor(sz);
  const tx = smoothstep(sx - x0);
  const tz = smoothstep(sz - z0);
  const a = hash2d(seed, x0, z0);
  const b = hash2d(seed, x0 + 1, z0);
  const c = hash2d(seed, x0, z0 + 1);
  const d = hash2d(seed, x0 + 1, z0 + 1);
  return lerp(lerp(a, b, tx), lerp(c, d, tx), tz);
}

export function terrainHeight(seed: number, x: number, z: number): number {
  const hills =
    valueNoise(seed, x, z, 42) * 14 +
    valueNoise(seed + 17, x, z, 18) * 7 +
    valueNoise(seed + 43, x, z, 8) * 3;
  return Math.max(6, Math.min(CHUNK_HEIGHT - 5, Math.floor(14 + hills)));
}

function shouldPlaceTree(seed: number, x: number, z: number, height: number): boolean {
  return height > SEA_LEVEL + 1 && hash2d(seed + 91, x, z) > 0.986;
}

export function generateChunk(seed: number, coord: ChunkCoord): Chunk {
  const chunk = createChunk(coord);

  for (let lx = 0; lx < CHUNK_SIZE; lx += 1) {
    for (let lz = 0; lz < CHUNK_SIZE; lz += 1) {
      const wx = coord.x * CHUNK_SIZE + lx;
      const wz = coord.z * CHUNK_SIZE + lz;
      const height = terrainHeight(seed, wx, wz);
      const beach = height <= SEA_LEVEL + 1;

      for (let y = 0; y < CHUNK_HEIGHT; y += 1) {
        const index = y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE + lx;
        if (y > height) {
          chunk.blocks[index] = y <= SEA_LEVEL ? Blocks.Water : Blocks.Air;
        } else if (y === height) {
          chunk.blocks[index] = beach ? Blocks.Sand : Blocks.Grass;
        } else if (y > height - 4) {
          chunk.blocks[index] = beach ? Blocks.Sand : Blocks.Soil;
        } else {
          chunk.blocks[index] = Blocks.Stone;
        }
      }

      if (shouldPlaceTree(seed, wx, wz, height) && height + 6 < CHUNK_HEIGHT) {
        for (let y = height + 1; y <= height + 4; y += 1) {
          chunk.blocks[y * CHUNK_SIZE * CHUNK_SIZE + lz * CHUNK_SIZE + lx] = Blocks.Wood;
        }

        for (let ox = -2; ox <= 2; ox += 1) {
          for (let oy = 3; oy <= 6; oy += 1) {
            for (let oz = -2; oz <= 2; oz += 1) {
              const ax = lx + ox;
              const az = lz + oz;
              const y = height + oy;
              const rounded = Math.abs(ox) + Math.abs(oz) + Math.max(0, oy - 4);
              if (ax >= 0 && ax < CHUNK_SIZE && az >= 0 && az < CHUNK_SIZE && rounded <= 4) {
                chunk.blocks[y * CHUNK_SIZE * CHUNK_SIZE + az * CHUNK_SIZE + ax] = Blocks.Leaves;
              }
            }
          }
        }
      }
    }
  }

  return chunk;
}
