import { describe, expect, it } from 'vitest';
import { rollingAverage } from '@/utils/rollingAverage';

describe('rollingAverage', () => {
  it('computes a growing average until the window is full, then slides', () => {
    const result = rollingAverage([1, 2, 3, 4, 5], 3);
    expect(result).toEqual([1, 1.5, 2, 3, 4]);
  });

  it('averages over the whole array when the window exceeds its length', () => {
    const result = rollingAverage([2, 4, 6], 10);
    expect(result).toEqual([2, 3, 4]);
  });

  it('returns the values unchanged for a window of 1', () => {
    const result = rollingAverage([5, 10, 15], 1);
    expect(result).toEqual([5, 10, 15]);
  });

  it('returns an empty array for an empty input', () => {
    expect(rollingAverage([], 5)).toEqual([]);
  });

  it('defaults to a window of 5 when not specified', () => {
    const result = rollingAverage([1, 2, 3, 4, 5, 6]);
    // index 5 (6eme element) : fenetre des 5 derniers = [2,3,4,5,6] -> moyenne 4.
    expect(result[5]).toBe(4);
  });
});
