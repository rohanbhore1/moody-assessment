import { TestBed } from '@angular/core/testing';
import { provideMockStore, MockStore } from '@ngrx/store/testing';
import { Router } from '@angular/router';
import { of, throwError } from 'rxjs';

import { IssuerApiService } from '../../core/services/issuer-api.service';
import { IssuersEffects } from './issuers.effects';
import { IssuerActions } from './issuers.actions';
import { provideMockActions } from '@ngrx/effects/testing';
import { Actions } from '@ngrx/effects';
import { MessageService } from 'primeng/api';
import { MOCK_ISSUERS, MOCK_ISSUER_DETAILS } from '../../core/services/mock-data';

describe('IssuersEffects', () => {
  let effects: IssuersEffects;
  let actions$: Actions;
  let apiService: jest.Mocked<IssuerApiService>;
  let router: jest.Mocked<Router>;

  const mockApiService = {
    getIssuers: jest.fn(),
    getIssuerById: jest.fn(),
    submitFeedback: jest.fn(),
    login: jest.fn(),
  };

  const mockRouter = { navigate: jest.fn() };

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [
        IssuersEffects,
        provideMockStore(),
        provideMockActions(() => actions$),
        { provide: IssuerApiService, useValue: mockApiService },
        { provide: Router, useValue: mockRouter },
        MessageService,
      ],
    });

    effects = TestBed.inject(IssuersEffects);
    apiService = TestBed.inject(IssuerApiService) as jest.Mocked<IssuerApiService>;
    router = TestBed.inject(Router) as jest.Mocked<Router>;
  });

  afterEach(() => jest.clearAllMocks());

  describe('loadIssuers$', () => {
    it('should dispatch loadIssuersSuccess on successful API call', (done) => {
      const mockResponse = { issuers: MOCK_ISSUERS, total: MOCK_ISSUERS.length };
      mockApiService.getIssuers.mockReturnValue(of(mockResponse));

      const { hot, cold } = require('@ngrx/effects/testing');

      actions$ = of(IssuerActions.loadIssuers()) as Actions;

      effects.loadIssuers$.subscribe((action) => {
        expect(action).toEqual(IssuerActions.loadIssuersSuccess({ issuers: MOCK_ISSUERS }));
        done();
      });
    });

    it('should dispatch loadIssuersFailure on API error', (done) => {
      const error = { status: 503, code: 'SERVICE_UNAVAILABLE', message: 'Down' };
      mockApiService.getIssuers.mockReturnValue(throwError(() => error));

      actions$ = of(IssuerActions.loadIssuers()) as Actions;

      effects.loadIssuers$.subscribe((action) => {
        expect(action.type).toBe(IssuerActions.loadIssuersFailure.type);
        done();
      });
    });
  });

  describe('loadIssuerDetail$', () => {
    it('should dispatch loadIssuerDetailSuccess on successful call', (done) => {
      const detail = MOCK_ISSUER_DETAILS['issuer-001'];
      mockApiService.getIssuerById.mockReturnValue(of(detail));

      actions$ = of(IssuerActions.loadIssuerDetail({ id: 'issuer-001' })) as Actions;

      effects.loadIssuerDetail$.subscribe((action) => {
        expect(action).toEqual(IssuerActions.loadIssuerDetailSuccess({ detail }));
        done();
      });
    });
  });

  describe('submitFeedback$', () => {
    it('should dispatch submitFeedbackSuccess on successful submission', (done) => {
      const mockResponse = { id: 'fb-001', status: 'accepted' as const, message: 'OK' };
      mockApiService.submitFeedback.mockReturnValue(of(mockResponse));

      const mockPayload: any = {
        issuerId: 'issuer-001',
        analystId: 'user-001',
        step1: { analystName: 'Jane', analystEmail: 'jane@test.com', department: 'corp' },
        step2: { ratingScore: 4, agreedWithRating: true },
        step3: {
          rationale: 'Test rationale that is long enough',
          additionalNotes: '',
          categories: [],
        },
        submittedAt: new Date().toISOString(),
      };

      actions$ = of(IssuerActions.submitFeedback({ payload: mockPayload })) as Actions;

      effects.submitFeedback$.subscribe((action) => {
        expect(action).toEqual(IssuerActions.submitFeedbackSuccess({ feedbackId: 'fb-001' }));
        done();
      });
    });
  });
});
