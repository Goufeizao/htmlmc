import { HOTBAR_BLOCK_IDS, type BlockId } from '../world/blocks/blockRegistry';

export interface HotbarSlot {
  blockId: BlockId;
  count: number;
}

export function createInitialHotbar(): HotbarSlot[] {
  return HOTBAR_BLOCK_IDS.map((blockId) => ({ blockId, count: 32 }));
}

export function consumeFromSlot(slots: readonly HotbarSlot[], slotIndex: number): HotbarSlot[] {
  return slots.map((slot, index) =>
    index === slotIndex ? { ...slot, count: Math.max(0, slot.count - 1) } : { ...slot },
  );
}

export function addToHotbar(slots: readonly HotbarSlot[], blockId: BlockId, amount = 1): HotbarSlot[] {
  const existingIndex = slots.findIndex((slot) => slot.blockId === blockId);
  if (existingIndex >= 0) {
    return slots.map((slot, index) =>
      index === existingIndex ? { ...slot, count: slot.count + amount } : { ...slot },
    );
  }

  const emptyIndex = slots.findIndex((slot) => slot.count <= 0);
  if (emptyIndex >= 0) {
    return slots.map((slot, index) =>
      index === emptyIndex ? { blockId, count: amount } : { ...slot },
    );
  }

  return slots.map((slot) => ({ ...slot }));
}
