import { describe, it, expect } from 'vitest';
import { validateCredentials, mapNominatimResults, buildSearchParams } from '../../frontend/lib.js';

// --- validateCredentials ---

describe('validateCredentials', () => {
  it('accepts valid credentials', () => {
    expect(validateCredentials('admin', 'password123')).toBe(true);
  });

  it('rejects wrong password', () => {
    expect(validateCredentials('admin', 'wrong')).toBe(false);
  });

  it('rejects empty username', () => {
    expect(validateCredentials('', 'password123')).toBe(false);
  });

  it('rejects empty password', () => {
    expect(validateCredentials('admin', '')).toBe(false);
  });
});

// --- mapNominatimResults ---

describe('mapNominatimResults', () => {
  it('maps a full result correctly', () => {
    const input = [{
      display_name: '1 Queen Street, Auckland CBD, Auckland, 1010, New Zealand',
      address: { suburb: 'Auckland CBD', city: 'Auckland', postcode: '1010' },
    }];
    expect(mapNominatimResults(input)).toEqual([{
      fullAddress: '1 Queen Street, Auckland CBD, Auckland, 1010, New Zealand',
      suburb     : 'Auckland CBD',
      city       : 'Auckland',
      postcode   : '1010',
    }]);
  });

  it('falls back to neighbourhood when suburb is absent', () => {
    const input = [{ display_name: 'X', address: { neighbourhood: 'Ponsonby', city: 'Auckland', postcode: '1011' } }];
    expect(mapNominatimResults(input)[0].suburb).toBe('Ponsonby');
  });

  it('falls back to town when city is absent', () => {
    const input = [{ display_name: 'X', address: { town: 'Matamata', postcode: '3400' } }];
    expect(mapNominatimResults(input)[0].city).toBe('Matamata');
  });

  it('returns null for all missing address fields', () => {
    const input = [{ display_name: 'X', address: {} }];
    const result = mapNominatimResults(input)[0];
    expect(result.suburb).toBeNull();
    expect(result.city).toBeNull();
    expect(result.postcode).toBeNull();
  });

  it('returns an empty array for empty input', () => {
    expect(mapNominatimResults([])).toEqual([]);
  });
});

// --- buildSearchParams ---

describe('buildSearchParams', () => {
  it('restricts results to NZ', () => {
    expect(buildSearchParams('queen street').get('countrycodes')).toBe('nz');
  });

  it('passes the query through unchanged', () => {
    expect(buildSearchParams('queen street').get('q')).toBe('queen street');
  });

  it('requests JSON format', () => {
    expect(buildSearchParams('queen street').get('format')).toBe('json');
  });
});
