import { create } from 'zustand';
import { getBlockDef, type BlockId } from '../world/blocks/blockRegistry';
import type { BlockPosition } from '../world/chunks/types';
import { addToHotbar, consumeFromSlot, createInitialHotbar, type HotbarSlot } from '../player/inventory';
import {
  applyDamage,
  createSurvivalState,
  tickSurvival,
  type SurvivalState,
} from '../survival/survival';

export interface PlayerSnapshot {
  position: [number, number, number];
  velocity: [number, number, number];
  grounded: boolean;
}

export interface DebugSnapshot {
  fps: number;
  chunkCount: number;
  meshFaces: number;
}

interface GameState {
  seed: number;
  worldName: string;
  pointerLocked: boolean;
  selectedSlot: number;
  hotbar: HotbarSlot[];
  target?: {
    position: BlockPosition;
    previous: BlockPosition;
    blockId: BlockId;
  };
  player: PlayerSnapshot;
  survival: SurvivalState;
  debug: DebugSnapshot;
  notice: string;
  setPointerLocked: (locked: boolean) => void;
  selectSlot: (index: number) => void;
  addBlock: (blockId: BlockId, amount?: number) => void;
  consumeSelectedBlock: () => BlockId | undefined;
  setTarget: (target: GameState['target']) => void;
  setPlayer: (player: PlayerSnapshot) => void;
  setDebug: (debug: Partial<DebugSnapshot>) => void;
  tick: (deltaSeconds: number, moving: boolean) => void;
  damage: (amount: number) => void;
  resetRun: () => void;
  setNotice: (notice: string) => void;
}

export const useGameStore = create<GameState>((set, get) => ({
  seed: 73541,
  worldName: 'first-world',
  pointerLocked: false,
  selectedSlot: 0,
  hotbar: createInitialHotbar(),
  target: undefined,
  player: {
    position: [8, 42, 8],
    velocity: [0, 0, 0],
    grounded: false,
  },
  survival: createSurvivalState(),
  debug: {
    fps: 0,
    chunkCount: 0,
    meshFaces: 0,
  },
  notice: '',
  setPointerLocked: (locked) => set({ pointerLocked: locked }),
  selectSlot: (index) => {
    const clamped = Math.max(0, Math.min(get().hotbar.length - 1, index));
    const block = getBlockDef(get().hotbar[clamped].blockId);
    set({ selectedSlot: clamped, notice: block.name });
  },
  addBlock: (blockId, amount = 1) => set((state) => ({ hotbar: addToHotbar(state.hotbar, blockId, amount) })),
  consumeSelectedBlock: () => {
    const state = get();
    const slot = state.hotbar[state.selectedSlot];
    if (!slot || slot.count <= 0) {
      set({ notice: 'Empty slot' });
      return undefined;
    }

    set({ hotbar: consumeFromSlot(state.hotbar, state.selectedSlot) });
    return slot.blockId;
  },
  setTarget: (target) => set({ target }),
  setPlayer: (player) => set({ player }),
  setDebug: (debug) => set((state) => ({ debug: { ...state.debug, ...debug } })),
  tick: (deltaSeconds, moving) =>
    set((state) => ({ survival: tickSurvival(state.survival, deltaSeconds, moving) })),
  damage: (amount) => set((state) => ({ survival: applyDamage(state.survival, amount) })),
  resetRun: () =>
    set({
      player: { position: [8, 42, 8], velocity: [0, 0, 0], grounded: false },
      survival: createSurvivalState(),
      hotbar: createInitialHotbar(),
      selectedSlot: 0,
      notice: 'New run',
    }),
  setNotice: (notice) => set({ notice }),
}));
