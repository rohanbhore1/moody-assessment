import { createFeatureSelector, createSelector } from '@ngrx/store';
import { issuerAdapter, IssuersState } from './issuers.reducer';
import { IssuerDetail } from '../../core/models/issuer.model';
import { toIssuerViewModel, IssuerViewModel } from '../../core/models/view-models';

export const selectIssuersFeature = createFeatureSelector<IssuersState>('issuers');

// Entity adapter selectors
const { selectAll, selectEntities, selectTotal } = issuerAdapter.getSelectors(selectIssuersFeature);
export const selectAllIssuers = selectAll;
export const selectIssuerEntities = selectEntities;
export const selectIssuersTotal = selectTotal;

// Loading / error
export const selectIssuersLoading = createSelector(selectIssuersFeature, (s) => s.loading);
export const selectDetailLoading = createSelector(selectIssuersFeature, (s) => s.detailLoading);
export const selectIssuersError = createSelector(selectIssuersFeature, (s) => s.error);

// Filters
export const selectSearchTerm = createSelector(selectIssuersFeature, (s) => s.searchTerm);
export const selectSortColumn = createSelector(selectIssuersFeature, (s) => s.sortColumn);
export const selectSortDirection = createSelector(selectIssuersFeature, (s) => s.sortDirection);

// Filtered + mapped to view models (sorting delegated to web worker in component)
export const selectFilteredIssuers = createSelector(
  selectAll,
  selectSearchTerm,
  (issuers, term) => {
    if (!term.trim()) return issuers;
    const lower = term.toLowerCase();
    return issuers.filter(
      (i) =>
        i.name.toLowerCase().includes(lower) ||
        i.industry.toLowerCase().includes(lower) ||
        i.country.toLowerCase().includes(lower),
    );
  },
);

export const selectFilteredIssuerViewModels = createSelector(
  selectFilteredIssuers,
  (issuers): IssuerViewModel[] => issuers.map(toIssuerViewModel),
);

// Detail selectors
export const selectIssuerDetails = createSelector(selectIssuersFeature, (s) => s.details);

export const selectIssuerDetailById = (id: string) =>
  createSelector(selectIssuerDetails, (details): IssuerDetail | null => details[id] ?? null);

// Feedback
export const selectFeedbackSubmitting = createSelector(
  selectIssuersFeature,
  (s) => s.feedbackSubmitting,
);
export const selectFeedbackSuccess = createSelector(selectIssuersFeature, (s) => s.feedbackSuccess);
