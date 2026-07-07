import { describe, expect, it } from 'vitest';
import { Blocks } from '../world/blocks/blockRegistry';
import { addToHotbar, consumeFromSlot, createInitialHotbar } from './inventory';

describe('inventory hotbar', () => {
  it('starts with block stacks for the playable loop', () => {
    const hotbar = createInitialHotbar();
    expect(hotbar).toHaveLength(6);
    expect(hotbar.every((slot) => slot.count > 0)).toBe(true);
  });

  it('consumes from one selected slot without mutating the original array', () => {
    const hotbar = createInitialHotbar();
    const next = consumeFromSlot(hotbar, 0);
    expect(next[0].count).toBe(hotbar[0].count - 1);
    expect(hotbar[0].count).toBe(32);
  });

  it('adds collected blocks to an existing stack', () => {
    const hotbar = createInitialHotbar();
    const next = addToHotbar(hotbar, Blocks.Stone, 3);
    const stone = next.find((slot) => slot.blockId === Blocks.Stone);
    expect(stone?.count).toBe(35);
  });
});
