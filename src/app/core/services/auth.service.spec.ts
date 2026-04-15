import { TestBed } from '@angular/core/testing';
import { lastValueFrom } from 'rxjs';
import { AuthService } from './auth.service';
import { IssuerApiService } from './issuer-api.service';
import { Router } from '@angular/router';
import { of } from 'rxjs';

describe('AuthService', () => {
  let service: AuthService;

  const mockToken = [
    btoa(JSON.stringify({ alg: 'HS256', typ: 'JWT' })),
    btoa(
      JSON.stringify({
        sub: 'user-001',
        role: 'analyst',
        name: 'Jane',
        iat: Math.floor(Date.now() / 1000),
        exp: Math.floor(Date.now() / 1000) + 3600,
      }),
    ),
    btoa('sig'),
  ].join('.');

  const mockApiService = {
    login: jest.fn(),
    getIssuers: jest.fn(),
    getIssuerById: jest.fn(),
    submitFeedback: jest.fn(),
  };

  const mockRouter = { navigate: jest.fn() };

  beforeEach(() => {
    localStorage.clear();
    TestBed.configureTestingModule({
      providers: [
        AuthService,
        { provide: IssuerApiService, useValue: mockApiService },
        { provide: Router, useValue: mockRouter },
      ],
    });
    service = TestBed.inject(AuthService);
    jest.clearAllMocks();
  });

  it('should be created', () => {
    expect(service).toBeTruthy();
  });

  it('isAuthenticated should return false when no token', () => {
    expect(service.isAuthenticated).toBe(false);
  });

  it('login() should store token and emit user', async () => {
    mockApiService.login.mockReturnValue(of({ accessToken: mockToken, expiresIn: 3600 }));

    await lastValueFrom(service.login({ username: 'analyst', password: 'password' }));

    expect(localStorage.getItem('moody_access_token')).toBe(mockToken);
    expect(service.isAuthenticated).toBe(true);
    expect(service.currentUser?.role).toBe('analyst');
  });

  it('logout() should clear token and navigate to login', () => {
    localStorage.setItem('moody_access_token', mockToken);
    service.logout();
    expect(localStorage.getItem('moody_access_token')).toBeNull();
    expect(mockRouter.navigate).toHaveBeenCalledWith(['/login']);
  });

  it('hasRole() returns true for matching role', async () => {
    mockApiService.login.mockReturnValue(of({ accessToken: mockToken, expiresIn: 3600 }));
    await lastValueFrom(service.login({ username: 'analyst', password: 'password' }));
    expect(service.hasRole(['analyst'])).toBe(true);
    expect(service.hasRole(['admin'])).toBe(false);
  });
});
