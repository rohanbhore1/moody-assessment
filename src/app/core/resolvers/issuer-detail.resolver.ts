import { inject } from '@angular/core';
import { ActivatedRouteSnapshot, ResolveFn, Router } from '@angular/router';
import { Store } from '@ngrx/store';
import { Actions, ofType } from '@ngrx/effects';
import { EMPTY, race } from 'rxjs';
import { take, switchMap } from 'rxjs/operators';
import { IssuerActions } from '../../store/issuers/issuers.actions';
import { selectIssuerDetailById } from '../../store/issuers/issuers.selectors';
import { IssuerDetail } from '../models/issuer.model';

export const issuerDetailResolver: ResolveFn<IssuerDetail | null> = (
  route: ActivatedRouteSnapshot,
) => {
  const store = inject(Store);
  const actions$ = inject(Actions);
  const router = inject(Router);
  const id = route.paramMap.get('id')!;

  // Dispatch load — effect handles caching via selectIssuerDetailById check
  store.dispatch(IssuerActions.loadIssuerDetail({ id }));

  return race(
    actions$.pipe(ofType(IssuerActions.loadIssuerDetailSuccess), take(1)),
    actions$.pipe(ofType(IssuerActions.loadIssuerDetailFailure), take(1)),
  ).pipe(
    switchMap((action) => {
      if (action.type === IssuerActions.loadIssuerDetailFailure.type) {
        router.navigate(['/dashboard']);
        return EMPTY;
      }
      return store.select(selectIssuerDetailById(id)).pipe(take(1));
    }),
  );
};
