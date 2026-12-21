import { describe, expect, it } from 'vitest';
import { idToIri, iriToId } from '@/utils/iri';

describe('iriToId', () => {
  it('extracts the trailing numeric id from an IRI', () => {
    expect(iriToId('/api/football_matches/42')).toBe(42);
  });

  it('works with a minimal single-segment IRI', () => {
    expect(iriToId('/123')).toBe(123);
  });

  it('throws for an IRI without a trailing numeric id', () => {
    expect(() => iriToId('/api/football_matches/')).toThrow('IRI invalide');
  });

  it('throws for a completely non-numeric string', () => {
    expect(() => iriToId('not-an-iri')).toThrow('IRI invalide');
  });
});

describe('idToIri', () => {
  it('builds the expected API IRI', () => {
    expect(idToIri('teams', 7)).toBe('/api/teams/7');
  });
});
