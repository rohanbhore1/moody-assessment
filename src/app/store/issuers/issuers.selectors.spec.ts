import {
  selectFilteredIssuers,
  selectIssuerDetailById,
  selectIssuersLoading,
} from './issuers.selectors';
import { initialIssuersState, issuerAdapter } from './issuers.reducer';
import { MOCK_ISSUERS, MOCK_ISSUER_DETAILS } from '../../core/services/mock-data';
import { AppState } from '../app.state';

function buildState(overrides = {}): AppState {
  const populated = issuerAdapter.setAll(MOCK_ISSUERS, initialIssuersState);
  return {
    issuers: { ...populated, ...overrides },
  };
}

describe('issuers selectors', () => {
  describe('selectIssuersLoading', () => {
    it('returns false when not loading', () => {
      expect(selectIssuersLoading(buildState())).toBe(false);
    });

    it('returns true when loading', () => {
      expect(selectIssuersLoading(buildState({ loading: true }))).toBe(true);
    });
  });

  describe('selectFilteredIssuers', () => {
    it('returns all issuers when no search term', () => {
      const result = selectFilteredIssuers(buildState());
      expect(result.length).toBe(MOCK_ISSUERS.length);
    });

    it('filters by name (case insensitive)', () => {
      const result = selectFilteredIssuers(buildState({ searchTerm: 'apple' }));
      expect(result.length).toBe(1);
      expect(result[0].name).toBe('Apple Inc.');
    });

    it('filters by industry', () => {
      const result = selectFilteredIssuers(buildState({ searchTerm: 'banking' }));
      expect(result.every((i) => i.industry === 'Banking')).toBe(true);
    });

    it('returns empty array when no match', () => {
      const result = selectFilteredIssuers(buildState({ searchTerm: 'zzznomatch' }));
      expect(result.length).toBe(0);
    });
  });

  describe('selectIssuerDetailById', () => {
    it('returns null when detail not yet loaded', () => {
      const state = buildState({ details: {} });
      const result = selectIssuerDetailById('issuer-001')(state);
      expect(result).toBeNull();
    });

    it('returns detail when available', () => {
      const detail = MOCK_ISSUER_DETAILS['issuer-001'];
      const state = buildState({ details: { 'issuer-001': detail } });
      const result = selectIssuerDetailById('issuer-001')(state);
      expect(result).toEqual(detail);
    });
  });
});
