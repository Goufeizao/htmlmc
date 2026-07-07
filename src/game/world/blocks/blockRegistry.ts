export type BlockId = number;

export interface BlockTexture {
  tile: number;
  color: string;
}

export interface BlockDef {
  id: BlockId;
  key: string;
  name: string;
  solid: boolean;
  transparent: boolean;
  hardness: number;
  drops: BlockId[];
  texture: BlockTexture;
}

export const Blocks = {
  Air: 0,
  Grass: 1,
  Soil: 2,
  Stone: 3,
  Sand: 4,
  Water: 5,
  Wood: 6,
  Leaves: 7,
} as const;

export const BLOCK_DEFS: readonly BlockDef[] = [
  {
    id: Blocks.Air,
    key: 'air',
    name: 'Air',
    solid: false,
    transparent: true,
    hardness: 0,
    drops: [],
    texture: { tile: 0, color: '#00000000' },
  },
  {
    id: Blocks.Grass,
    key: 'mossgrass',
    name: 'Mossgrass',
    solid: true,
    transparent: false,
    hardness: 0.55,
    drops: [Blocks.Soil],
    texture: { tile: 1, color: '#79a957' },
  },
  {
    id: Blocks.Soil,
    key: 'loam',
    name: 'Loam',
    solid: true,
    transparent: false,
    hardness: 0.45,
    drops: [Blocks.Soil],
    texture: { tile: 2, color: '#8a6441' },
  },
  {
    id: Blocks.Stone,
    key: 'basalt',
    name: 'Basalt',
    solid: true,
    transparent: false,
    hardness: 1.35,
    drops: [Blocks.Stone],
    texture: { tile: 3, color: '#7c8580' },
  },
  {
    id: Blocks.Sand,
    key: 'sungrain',
    name: 'Sungrain',
    solid: true,
    transparent: false,
    hardness: 0.38,
    drops: [Blocks.Sand],
    texture: { tile: 4, color: '#d9c785' },
  },
  {
    id: Blocks.Water,
    key: 'shallow_water',
    name: 'Shallow Water',
    solid: false,
    transparent: true,
    hardness: 0,
    drops: [],
    texture: { tile: 5, color: '#3e93b7' },
  },
  {
    id: Blocks.Wood,
    key: 'rivenwood',
    name: 'Rivenwood',
    solid: true,
    transparent: false,
    hardness: 0.9,
    drops: [Blocks.Wood],
    texture: { tile: 6, color: '#9a6a38' },
  },
  {
    id: Blocks.Leaves,
    key: 'leafmesh',
    name: 'Leafmesh',
    solid: true,
    transparent: true,
    hardness: 0.2,
    drops: [Blocks.Leaves],
    texture: { tile: 7, color: '#5f994f' },
  },
];

const BLOCKS_BY_ID = new Map<BlockId, BlockDef>(BLOCK_DEFS.map((block) => [block.id, block]));

export const HOTBAR_BLOCK_IDS: readonly BlockId[] = [
  Blocks.Grass,
  Blocks.Soil,
  Blocks.Stone,
  Blocks.Sand,
  Blocks.Wood,
  Blocks.Leaves,
];

export function getBlockDef(id: BlockId): BlockDef {
  return BLOCKS_BY_ID.get(id) ?? BLOCK_DEFS[0];
}

export function isSolidBlock(id: BlockId): boolean {
  return getBlockDef(id).solid;
}

export function isTransparentBlock(id: BlockId): boolean {
  return getBlockDef(id).transparent;
}
