import { createEntityAdapter, EntityAdapter, EntityState } from '@ngrx/entity';
import { createReducer, on } from '@ngrx/store';
import { Issuer, IssuerDetail } from '../../core/models/issuer.model';
import { IssuerActions } from './issuers.actions';
import { ApiError } from '../../core/models/api.dto';

export interface IssuersState extends EntityState<Issuer> {
  // Entity adapter manages ids[] + entities{}
  details: Record<string, IssuerDetail>; // keyed by issuer id
  loading: boolean;
  detailLoading: boolean;
  error: ApiError | null;
  searchTerm: string;
  sortColumn: keyof Issuer | null;
  sortDirection: 'asc' | 'desc';
  feedbackSubmitting: boolean;
  feedbackSuccess: boolean;
  lastFeedbackId: string | null;
}

export const issuerAdapter: EntityAdapter<Issuer> = createEntityAdapter<Issuer>({
  selectId: (issuer) => issuer.id,
  sortComparer: false, // sorting handled in selector / web worker
});

export const initialIssuersState: IssuersState = issuerAdapter.getInitialState({
  details: {},
  loading: false,
  detailLoading: false,
  error: null,
  searchTerm: '',
  sortColumn: null,
  sortDirection: 'asc',
  feedbackSubmitting: false,
  feedbackSuccess: false,
  lastFeedbackId: null,
});

export const issuersReducer = createReducer(
  initialIssuersState,

  // Load list
  on(IssuerActions.loadIssuers, (state) => ({
    ...state,
    loading: true,
    error: null,
  })),
  on(IssuerActions.loadIssuersSuccess, (state, { issuers }) =>
    issuerAdapter.setAll(issuers, { ...state, loading: false }),
  ),
  on(IssuerActions.loadIssuersFailure, (state, { error }) => ({
    ...state,
    loading: false,
    error,
  })),

  // Load detail
  on(IssuerActions.loadIssuerDetail, (state) => ({
    ...state,
    detailLoading: true,
    error: null,
  })),
  on(IssuerActions.loadIssuerDetailSuccess, (state, { detail }) => ({
    ...state,
    detailLoading: false,
    details: { ...state.details, [detail.issuer.id]: detail },
  })),
  on(IssuerActions.loadIssuerDetailFailure, (state, { error }) => ({
    ...state,
    detailLoading: false,
    error,
  })),

  // Feedback
  on(IssuerActions.submitFeedback, (state) => ({
    ...state,
    feedbackSubmitting: true,
    feedbackSuccess: false,
    error: null,
  })),
  on(IssuerActions.submitFeedbackSuccess, (state, { feedbackId }) => ({
    ...state,
    feedbackSubmitting: false,
    feedbackSuccess: true,
    lastFeedbackId: feedbackId,
  })),
  on(IssuerActions.submitFeedbackFailure, (state, { error }) => ({
    ...state,
    feedbackSubmitting: false,
    feedbackSuccess: false,
    error,
  })),

  // UI filter actions — synchronous, no loading state
  on(IssuerActions.setSearchTerm, (state, { term }) => ({
    ...state,
    searchTerm: term,
  })),
  on(IssuerActions.setSort, (state, { column, direction }) => ({
    ...state,
    sortColumn: column,
    sortDirection: direction,
  })),
  on(IssuerActions.clearFilters, (state) => ({
    ...state,
    searchTerm: '',
    sortColumn: null,
    sortDirection: 'asc' as const,
  })),
);
