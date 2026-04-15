import { Injectable, inject } from '@angular/core';
import { Actions, createEffect, ofType } from '@ngrx/effects';
import { of } from 'rxjs';
import { catchError, map, switchMap, exhaustMap } from 'rxjs/operators';
import { Router } from '@angular/router';
import { IssuerApiService } from '../../core/services/issuer-api.service';
import { IssuerActions } from './issuers.actions';
import { ApiError } from '../../core/models/api.dto';
import { MessageService } from 'primeng/api';

@Injectable()
export class IssuersEffects {
  private actions$ = inject(Actions);
  private api = inject(IssuerApiService);
  private router = inject(Router);
  private toast = inject(MessageService);

  /**
   * switchMap: cancels in-flight requests when a new loadIssuers arrives.
   * Handles race conditions from rapid navigation or re-triggers.
   */
  loadIssuers$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IssuerActions.loadIssuers),
      switchMap(() =>
        this.api.getIssuers().pipe(
          map((res) => IssuerActions.loadIssuersSuccess({ issuers: res.issuers })),
          catchError((err) =>
            of(IssuerActions.loadIssuersFailure({ error: this.normalizeError(err) })),
          ),
        ),
      ),
    ),
  );

  /**
   * switchMap: if user navigates rapidly between issuers, only the last request matters.
   */
  loadIssuerDetail$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IssuerActions.loadIssuerDetail),
      switchMap(({ id }) =>
        this.api.getIssuerById(id).pipe(
          map((detail) => IssuerActions.loadIssuerDetailSuccess({ detail })),
          catchError((err) =>
            of(IssuerActions.loadIssuerDetailFailure({ error: this.normalizeError(err) })),
          ),
        ),
      ),
    ),
  );

  /**
   * exhaustMap: prevents double-submit by ignoring new events while one is in-flight.
   */
  submitFeedback$ = createEffect(() =>
    this.actions$.pipe(
      ofType(IssuerActions.submitFeedback),
      exhaustMap(({ payload }) =>
        this.api.submitFeedback(payload).pipe(
          map((res) => {
            this.toast.add({
              severity: 'success',
              summary: 'Feedback Submitted',
              detail: res.message,
              life: 4000,
            });
            return IssuerActions.submitFeedbackSuccess({ feedbackId: res.id });
          }),
          catchError((err) =>
            of(IssuerActions.submitFeedbackFailure({ error: this.normalizeError(err) })),
          ),
        ),
      ),
    ),
  );

  submitFeedbackSuccess$ = createEffect(
    () =>
      this.actions$.pipe(
        ofType(IssuerActions.submitFeedbackSuccess),
        map(() => this.router.navigate(['/dashboard'])),
      ),
    { dispatch: false },
  );

  private normalizeError(err: unknown): ApiError {
    if (err && typeof err === 'object' && 'status' in err) {
      return err as ApiError;
    }
    return { status: 500, code: 'UNKNOWN', message: 'An unexpected error occurred' };
  }
}
