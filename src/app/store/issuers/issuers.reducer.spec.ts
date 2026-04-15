import { issuersReducer, initialIssuersState } from './issuers.reducer';
import { IssuerActions } from './issuers.actions';
import { MOCK_ISSUERS, MOCK_ISSUER_DETAILS } from '../../core/services/mock-data';

describe('issuersReducer', () => {
  describe('Load Issuers', () => {
    it('should set loading to true on loadIssuers', () => {
      const state = issuersReducer(initialIssuersState, IssuerActions.loadIssuers());
      expect(state.loading).toBe(true);
      expect(state.error).toBeNull();
    });

    it('should populate entities on success', () => {
      const state = issuersReducer(
        { ...initialIssuersState, loading: true },
        IssuerActions.loadIssuersSuccess({ issuers: MOCK_ISSUERS }),
      );
      expect(state.loading).toBe(false);
      expect(state.ids.length).toBe(MOCK_ISSUERS.length);
      expect(state.entities['issuer-001']?.name).toBe('Apple Inc.');
    });

    it('should set error on failure', () => {
      const error = { status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Down' };
      const state = issuersReducer(
        { ...initialIssuersState, loading: true },
        IssuerActions.loadIssuersFailure({ error }),
      );
      expect(state.loading).toBe(false);
      expect(state.error).toEqual(error);
    });
  });

  describe('Load Issuer Detail', () => {
    it('should set detailLoading on loadIssuerDetail', () => {
      const state = issuersReducer(
        initialIssuersState,
        IssuerActions.loadIssuerDetail({ id: 'issuer-001' }),
      );
      expect(state.detailLoading).toBe(true);
    });

    it('should store detail by issuer id on success', () => {
      const detail = MOCK_ISSUER_DETAILS['issuer-001'];
      const state = issuersReducer(
        { ...initialIssuersState, detailLoading: true },
        IssuerActions.loadIssuerDetailSuccess({ detail }),
      );
      expect(state.detailLoading).toBe(false);
      expect(state.details['issuer-001']).toEqual(detail);
    });
  });

  describe('UI Filters', () => {
    it('should update searchTerm on setSearchTerm', () => {
      const state = issuersReducer(
        initialIssuersState,
        IssuerActions.setSearchTerm({ term: 'Apple' }),
      );
      expect(state.searchTerm).toBe('Apple');
    });

    it('should update sort on setSort', () => {
      const state = issuersReducer(
        initialIssuersState,
        IssuerActions.setSort({ column: 'name', direction: 'desc' }),
      );
      expect(state.sortColumn).toBe('name');
      expect(state.sortDirection).toBe('desc');
    });

    it('should reset filters on clearFilters', () => {
      const dirty = issuersReducer(
        initialIssuersState,
        IssuerActions.setSearchTerm({ term: 'test' }),
      );
      const reset = issuersReducer(dirty, IssuerActions.clearFilters());
      expect(reset.searchTerm).toBe('');
      expect(reset.sortColumn).toBeNull();
    });
  });

  describe('Submit Feedback', () => {
    it('should set feedbackSubmitting on submitFeedback', () => {
      const payload: any = {};
      const state = issuersReducer(initialIssuersState, IssuerActions.submitFeedback({ payload }));
      expect(state.feedbackSubmitting).toBe(true);
      expect(state.feedbackSuccess).toBe(false);
    });

    it('should set feedbackSuccess on submitFeedbackSuccess', () => {
      const state = issuersReducer(
        { ...initialIssuersState, feedbackSubmitting: true },
        IssuerActions.submitFeedbackSuccess({ feedbackId: 'fb-001' }),
      );
      expect(state.feedbackSubmitting).toBe(false);
      expect(state.feedbackSuccess).toBe(true);
      expect(state.lastFeedbackId).toBe('fb-001');
    });
  });
});
