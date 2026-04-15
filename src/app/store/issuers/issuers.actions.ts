import { createActionGroup, emptyProps, props } from '@ngrx/store';
import { Issuer, IssuerDetail } from '../../core/models/issuer.model';
import { FeedbackRequestDto } from '../../core/models/api.dto';
import { ApiError } from '../../core/models/api.dto';

export const IssuerActions = createActionGroup({
  source: 'Issuers',
  events: {
    // List
    'Load Issuers': emptyProps(),
    'Load Issuers Success': props<{ issuers: Issuer[] }>(),
    'Load Issuers Failure': props<{ error: ApiError }>(),

    // Detail
    'Load Issuer Detail': props<{ id: string }>(),
    'Load Issuer Detail Success': props<{ detail: IssuerDetail }>(),
    'Load Issuer Detail Failure': props<{ error: ApiError }>(),

    // Feedback
    'Submit Feedback': props<{ payload: FeedbackRequestDto }>(),
    'Submit Feedback Success': props<{ feedbackId: string }>(),
    'Submit Feedback Failure': props<{ error: ApiError }>(),

    // UI filters (no API call — synchronous)
    'Set Search Term': props<{ term: string }>(),
    'Set Sort': props<{ column: keyof Issuer; direction: 'asc' | 'desc' }>(),
    'Clear Filters': emptyProps(),
  },
});
