import { Component, ChangeDetectionStrategy, OnInit } from '@angular/core';
import { CommonModule } from '@angular/common';
import { Router, RouterModule } from '@angular/router';
import { ReactiveFormsModule, FormBuilder, FormGroup, Validators } from '@angular/forms';
import { InputTextModule } from 'primeng/inputtext';
import { PasswordModule } from 'primeng/password';
import { ButtonModule } from 'primeng/button';
import { CardModule } from 'primeng/card';
import { MessageModule } from 'primeng/message';
import { AuthService } from '../../core/services/auth.service';

@Component({
  selector: 'app-login',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [
    CommonModule,
    RouterModule,
    ReactiveFormsModule,
    InputTextModule,
    PasswordModule,
    ButtonModule,
    CardModule,
    MessageModule,
  ],
  template: `
    <div class="login-page">
      <div class="login-card">
        <div class="login-brand">
          <i class="pi pi-chart-line brand-icon"></i>
          <h1>Moody's Ratings</h1>
          <p>Credit Analytics Platform</p>
        </div>

        <form [formGroup]="form" (ngSubmit)="onSubmit()" novalidate>
          <div class="field">
            <label for="username">Username</label>
            <input
              id="username"
              pInputText
              formControlName="username"
              placeholder="analyst"
              autocomplete="username"
              class="w-full"
              aria-required="true"
            />
          </div>
          <div class="field">
            <label for="password">Password</label>
            <p-password
              inputId="password"
              formControlName="password"
              placeholder="password"
              [feedback]="false"
              [toggleMask]="true"
              styleClass="w-full"
              inputStyleClass="w-full"
              aria-required="true"
            />
          </div>

          @if (error) {
            <div class="login-error" role="alert">
              <i class="pi pi-exclamation-circle"></i>
              {{ error }}
            </div>
          }

          <button
            pButton
            type="submit"
            label="Sign In"
            icon="pi pi-sign-in"
            iconPos="right"
            class="w-full p-button-primary"
            [loading]="loading"
            [disabled]="form.invalid || loading"
          ></button>
        </form>

        <div class="login-hint">
          <strong>Demo:</strong> analyst / password &nbsp;|&nbsp; admin / admin
        </div>
      </div>
    </div>
  `,
  styles: [
    `
      .login-page {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: linear-gradient(135deg, #1a1a2e 0%, #16213e 50%, #0f3460 100%);
        padding: 1rem;
      }
      .login-card {
        background: white;
        border-radius: 16px;
        padding: 2.5rem;
        width: 100%;
        max-width: 420px;
        box-shadow: 0 20px 60px rgba(0, 0, 0, 0.3);
      }
      .login-brand {
        text-align: center;
        margin-bottom: 2rem;
        .brand-icon {
          font-size: 3rem;
          color: #1a56db;
          margin-bottom: 0.75rem;
          display: block;
        }
        h1 {
          font-size: 1.5rem;
          font-weight: 800;
          margin: 0 0 0.25rem;
          color: #111;
        }
        p {
          color: #666;
          margin: 0;
          font-size: 0.875rem;
        }
      }
      .field {
        display: flex;
        flex-direction: column;
        gap: 0.375rem;
        margin-bottom: 1rem;
        label {
          font-size: 0.875rem;
          font-weight: 600;
          color: #374151;
        }
      }
      .login-error {
        background: #fef2f2;
        border: 1px solid #fecaca;
        color: #dc2626;
        border-radius: 6px;
        padding: 0.625rem;
        font-size: 0.875rem;
        margin-bottom: 1rem;
        display: flex;
        align-items: center;
        gap: 0.5rem;
      }
      .login-hint {
        margin-top: 1.25rem;
        text-align: center;
        font-size: 0.8125rem;
        color: #6b7280;
        background: #f9fafb;
        border-radius: 6px;
        padding: 0.625rem;
      }
    `,
  ],
})
export class LoginComponent implements OnInit {
  form!: FormGroup;
  loading = false;
  error: string | null = null;

  constructor(
    private fb: FormBuilder,
    private auth: AuthService,
    private router: Router,
  ) {}

  ngOnInit(): void {
    this.form = this.fb.group({
      username: ['', Validators.required],
      password: ['', Validators.required],
    });

    // Redirect if already logged in
    if (this.auth.isAuthenticated) {
      this.router.navigate(['/dashboard']);
    }
  }

  onSubmit(): void {
    if (this.form.invalid || this.loading) return;
    this.loading = true;
    this.error = null;

    this.auth.login(this.form.value).subscribe({
      next: () => {
        this.loading = false;
        this.router.navigate(['/dashboard']);
      },
      error: (err) => {
        this.loading = false;
        this.error = err?.message ?? 'Login failed. Please try again.';
      },
    });
  }
}
