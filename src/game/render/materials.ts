import * as THREE from 'three';
import { BLOCK_DEFS } from '../world/blocks/blockRegistry';

const ATLAS_COLUMNS = 4;
const ATLAS_ROWS = 2;
const TILE_SIZE = 16;

function shade(hex: string, amount: number): string {
  const value = Number.parseInt(hex.replace('#', '').slice(0, 6), 16);
  const r = Math.max(0, Math.min(255, ((value >> 16) & 255) + amount));
  const g = Math.max(0, Math.min(255, ((value >> 8) & 255) + amount));
  const b = Math.max(0, Math.min(255, (value & 255) + amount));
  return `rgb(${r}, ${g}, ${b})`;
}

function drawTile(ctx: CanvasRenderingContext2D, tile: number, color: string): void {
  const x = (tile % ATLAS_COLUMNS) * TILE_SIZE;
  const y = Math.floor(tile / ATLAS_COLUMNS) * TILE_SIZE;
  ctx.fillStyle = color;
  ctx.fillRect(x, y, TILE_SIZE, TILE_SIZE);
  ctx.fillStyle = shade(color, 28);
  for (let i = 0; i < 8; i += 1) {
    const px = x + ((i * 5 + tile * 3) % TILE_SIZE);
    const py = y + ((i * 7 + tile * 5) % TILE_SIZE);
    ctx.fillRect(px, py, 2, 2);
  }
  ctx.fillStyle = shade(color, -24);
  for (let i = 0; i < 6; i += 1) {
    const px = x + ((i * 9 + tile) % TILE_SIZE);
    const py = y + ((i * 4 + tile * 2) % TILE_SIZE);
    ctx.fillRect(px, py, 3, 2);
  }
}

export function createVoxelMaterial(): THREE.MeshLambertMaterial {
  const canvas = document.createElement('canvas');
  canvas.width = ATLAS_COLUMNS * TILE_SIZE;
  canvas.height = ATLAS_ROWS * TILE_SIZE;
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Could not create texture atlas context.');
  }

  for (const block of BLOCK_DEFS) {
    if (block.id === 0) {
      continue;
    }
    drawTile(ctx, block.texture.tile, block.texture.color);
  }

  const texture = new THREE.CanvasTexture(canvas);
  texture.magFilter = THREE.NearestFilter;
  texture.minFilter = THREE.NearestFilter;
  texture.colorSpace = THREE.SRGBColorSpace;

  return new THREE.MeshLambertMaterial({
    map: texture,
    vertexColors: true,
    alphaTest: 0.2,
  });
}
