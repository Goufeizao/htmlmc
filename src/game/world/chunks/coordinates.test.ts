import { describe, expect, it } from 'vitest';
import { localToIndex, positiveModulo, worldToChunk, worldToLocal } from './coordinates';

describe('chunk coordinates', () => {
  it('maps negative world positions to stable chunk coordinates', () => {
    expect(worldToChunk(-1, -17)).toEqual({ x: -1, z: -2 });
    expect(worldToLocal({ x: -1, y: 4, z: -17 })).toEqual({ x: 15, y: 4, z: 15 });
  });

  it('keeps positive modulo within local chunk bounds', () => {
    expect(positiveModulo(-33, 16)).toBe(15);
    expect(positiveModulo(32, 16)).toBe(0);
  });

  it('uses y-major index layout for packed chunk blocks', () => {
    expect(localToIndex(0, 1, 0)).toBe(256);
    expect(localToIndex(3, 2, 4)).toBe(2 * 256 + 4 * 16 + 3);
  });
});
