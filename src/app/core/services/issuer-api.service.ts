import { Injectable } from '@angular/core';
import { HttpClient } from '@angular/common/http';
import { Observable, of, throwError, timer } from 'rxjs';
import { mergeMap, delay } from 'rxjs/operators';
import { environment } from '../../../environments/environment';
import { Issuer, IssuerDetail } from '../models/issuer.model';
import {
  IssuersResponseDto,
  IssuerDetailResponseDto,
  FeedbackRequestDto,
  FeedbackResponseDto,
  AuthRequestDto,
  AuthResponseDto,
} from '../models/api.dto';
import { MOCK_ISSUERS, MOCK_ISSUER_DETAILS } from './mock-data';

/**
 * IssuerApiService abstracts HTTP calls.
 * In dev, injectMock() returns simulated responses with delay + 10% failure rate.
 * Swap to real HTTP by toggling environment.useMockApi.
 */
@Injectable({ providedIn: 'root' })
export class IssuerApiService {
  private readonly base = environment.apiBaseUrl;

  constructor(private http: HttpClient) {}

  getIssuers(): Observable<IssuersResponseDto> {
    return this.mock({
      issuers: MOCK_ISSUERS,
      total: MOCK_ISSUERS.length,
    });
  }

  getIssuerById(id: string): Observable<IssuerDetailResponseDto> {
    const detail = MOCK_ISSUER_DETAILS[id];
    if (!detail) {
      return throwError(() => ({
        status: 404,
        code: 'NOT_FOUND',
        message: `Issuer ${id} not found`,
      }));
    }
    return this.mock(detail);
  }

  submitFeedback(payload: FeedbackRequestDto): Observable<FeedbackResponseDto> {
    // Validate required fields at the boundary
    if (!payload.issuerId || !payload.step1?.analystEmail) {
      return throwError(() => ({
        status: 400,
        code: 'VALIDATION_ERROR',
        message: 'Missing required fields',
        details: {
          issuerId: !payload.issuerId ? ['Issuer ID is required'] : [],
          analystEmail: !payload.step1?.analystEmail ? ['Analyst email is required'] : [],
        },
      }));
    }
    return this.mock<FeedbackResponseDto>({
      id: `fb-${Date.now()}`,
      status: 'accepted',
      message: 'Feedback submitted successfully',
    });
  }

  login(credentials: AuthRequestDto): Observable<AuthResponseDto> {
    // Mock: analyst / password → token, anything else → 401
    if (credentials.username === 'analyst' && credentials.password === 'password') {
      const token = this.buildMockJwt({
        sub: 'analyst-001',
        role: 'analyst',
        name: 'Jane Analyst',
      });
      return this.mock<AuthResponseDto>({ accessToken: token, expiresIn: 3600 });
    }
    if (credentials.username === 'admin' && credentials.password === 'admin') {
      const token = this.buildMockJwt({ sub: 'admin-001', role: 'admin', name: 'Admin User' });
      return this.mock<AuthResponseDto>({ accessToken: token, expiresIn: 3600 });
    }
    return timer(environment.simulateApiDelay).pipe(
      mergeMap(() =>
        throwError(() => ({ status: 401, code: 'UNAUTHORIZED', message: 'Invalid credentials' })),
      ),
    );
  }

  /** Simulates network delay + 10% random failure for all mock responses */
  private mock<T>(data: T): Observable<T> {
    return timer(environment.simulateApiDelay).pipe(
      mergeMap(() => {
        if (Math.random() < environment.simulateFailureRate) {
          return throwError(() => ({
            status: 503,
            code: 'SERVICE_UNAVAILABLE',
            message: 'Simulated transient API failure. Please retry.',
          }));
        }
        return of(data);
      }),
    );
  }

  /**
   * Builds a structurally-valid mock JWT (not cryptographically signed).
   * Never send to production — dev/test only.
   */
  private buildMockJwt(payload: { sub: string; role: string; name: string }): string {
    const header = btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
    const body = btoa(
      JSON.stringify({
        ...payload,
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    );
    const sig = btoa('mock-signature');
    return `${header}.${body}.${sig}`;
  }
}
