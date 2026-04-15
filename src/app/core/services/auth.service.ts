import { Injectable } from '@angular/core';
import { Router } from '@angular/router';
import { BehaviorSubject, Observable } from 'rxjs';
import { tap } from 'rxjs/operators';
import { IssuerApiService } from './issuer-api.service';
import { AuthRequestDto, AuthResponseDto } from '../models/api.dto';
import { UserRole } from '../models/issuer.model';

export interface AuthUser {
  sub: string;
  name: string;
  role: UserRole;
  exp: number;
}

const TOKEN_KEY = 'moody_access_token';

@Injectable({ providedIn: 'root' })
export class AuthService {
  private readonly _user$ = new BehaviorSubject<AuthUser | null>(this.loadUser());

  readonly user$: Observable<AuthUser | null> = this._user$.asObservable();

  constructor(
    private api: IssuerApiService,
    private router: Router,
  ) {}

  get currentUser(): AuthUser | null {
    return this._user$.getValue();
  }

  get isAuthenticated(): boolean {
    const user = this.currentUser;
    if (!user) return false;
    return user.exp * 1000 > Date.now();
  }

  hasRole(roles: UserRole[]): boolean {
    return roles.includes(this.currentUser?.role as UserRole);
  }

  login(credentials: AuthRequestDto): Observable<AuthResponseDto> {
    return this.api.login(credentials).pipe(
      tap((res) => {
        localStorage.setItem(TOKEN_KEY, res.accessToken);
        const user = this.decodeToken(res.accessToken);
        this._user$.next(user);
      }),
    );
  }

  logout(): void {
    localStorage.removeItem(TOKEN_KEY);
    this._user$.next(null);
    this.router.navigate(['/login']);
  }

  getToken(): string | null {
    return localStorage.getItem(TOKEN_KEY);
  }

  private loadUser(): AuthUser | null {
    const token = localStorage.getItem(TOKEN_KEY);
    if (!token) return null;
    try {
      const user = this.decodeToken(token);
      if (user.exp * 1000 < Date.now()) {
        localStorage.removeItem(TOKEN_KEY);
        return null;
      }
      return user;
    } catch {
      localStorage.removeItem(TOKEN_KEY);
      return null;
    }
  }

  private decodeToken(token: string): AuthUser {
    const parts = token.split('.');
    if (parts.length !== 3) throw new Error('Invalid JWT structure');
    // Base64url decode (handles padding)
    const decode = (s: string) => {
      const pad = s.length % 4 === 0 ? '' : '='.repeat(4 - (s.length % 4));
      return JSON.parse(atob(s.replace(/-/g, '+').replace(/_/g, '/') + pad));
    };
    return decode(parts[1]) as AuthUser;
  }
}
