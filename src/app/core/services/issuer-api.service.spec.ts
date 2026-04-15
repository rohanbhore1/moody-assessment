import { TestBed } from '@angular/core/testing';
import { lastValueFrom } from 'rxjs';
import { IssuerApiService } from './issuer-api.service';
import { provideHttpClient } from '@angular/common/http';

// Set fast simulated delay for tests
jest.mock('../../../environments/environment', () => ({
  environment: {
    production: false,
    apiBaseUrl: '/api',
    simulateApiDelay: 0,
    simulateFailureRate: 0,
    workerEnabled: false,
  },
}));

describe('IssuerApiService', () => {
  let service: IssuerApiService;

  beforeEach(() => {
    TestBed.configureTestingModule({
      providers: [IssuerApiService, provideHttpClient()],
    });
    service = TestBed.inject(IssuerApiService);
  });

  it('should be created', () => expect(service).toBeTruthy());

  it('getIssuers() should return mock issuers', async () => {
    const result = await lastValueFrom(service.getIssuers());
    expect(result?.issuers).toBeDefined();
    expect(result.issuers.length).toBeGreaterThan(0);
    expect(result.issuers[0].name).toBe('Apple Inc.');
  });

  it('getIssuerById() should return detail for known id', async () => {
    const result = await lastValueFrom(service.getIssuerById('issuer-001'));
    expect(result?.issuer.id).toBe('issuer-001');
    expect(result.ratingHistory.length).toBeGreaterThan(0);
    expect(result.keyDrivers.length).toBeGreaterThan(0);
    expect(result.aiInsight).toBeDefined();
  });

  it('getIssuerById() should return error for unknown id', async () => {
    await expect(lastValueFrom(service.getIssuerById('unknown-id'))).rejects.toMatchObject({
      status: 404,
    });
  });

  it('submitFeedback() should reject missing issuerId', async () => {
    await expect(
      lastValueFrom(
        service.submitFeedback({
          issuerId: '',
          analystId: 'test',
          step1: { analystName: 'A', analystEmail: '', department: 'b' },
          step2: { ratingScore: 3, agreedWithRating: false },
          step3: { rationale: 'test', additionalNotes: '', categories: [] },
          submittedAt: new Date().toISOString(),
        }),
      ),
    ).rejects.toMatchObject({ status: 400 });
  });
});
