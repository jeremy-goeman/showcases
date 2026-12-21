import { describe, expect, it } from 'vitest';
import { computeConfidence } from '@/utils/confidence';

describe('computeConfidence', () => {
  it('labels a clear favourite as "Match prévisible"', () => {
    const result = computeConfidence(0.9, 0.05, 0.05);
    expect(result.index).toBeCloseTo(0.85, 6);
    expect(result.label).toBe('Match prévisible');
  });

  it('labels a moderate gap as "Incertitude modérée"', () => {
    const result = computeConfidence(0.7, 0.2, 0.1);
    expect(result.index).toBeCloseTo(0.5, 6);
    expect(result.label).toBe('Incertitude modérée');
  });

  it('labels a near three-way tie as "Match imprévisible"', () => {
    const result = computeConfidence(0.34, 0.33, 0.33);
    expect(result.index).toBeCloseTo(0.01, 6);
    expect(result.label).toBe('Match imprévisible');
  });

  it('normalizes probabilities that do not already sum to 1', () => {
    // 2/1/1 -> normalise en 0.5/0.25/0.25, ecart top-second = 0.25.
    const result = computeConfidence(2, 1, 1);
    expect(result.index).toBeCloseTo(0.25, 6);
    expect(result.label).toBe('Match imprévisible');
  });

  it('does not divide by zero when all probabilities are zero', () => {
    const result = computeConfidence(0, 0, 0);
    expect(result.index).toBe(0);
    expect(result.label).toBe('Match imprévisible');
  });

  it('is order-independent (finds the true top two regardless of argument order)', () => {
    const result = computeConfidence(0.1, 0.8, 0.1);
    expect(result.index).toBeCloseTo(0.7, 6);
    expect(result.label).toBe('Match prévisible');
  });
});
