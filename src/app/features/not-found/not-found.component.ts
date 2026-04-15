import { Component, ChangeDetectionStrategy } from '@angular/core';
import { RouterModule } from '@angular/router';
import { ButtonModule } from 'primeng/button';

@Component({
  selector: 'app-not-found',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  imports: [RouterModule, ButtonModule],
  template: `
    <div class="not-found">
      <div class="content">
        <span class="code" aria-hidden="true">404</span>
        <h1>Page Not Found</h1>
        <p>The resource you're looking for doesn't exist or has been moved.</p>
        <a routerLink="/dashboard" pButton label="Back to Dashboard" icon="pi pi-home"></a>
      </div>
    </div>
  `,
  styles: [
    `
      .not-found {
        min-height: 100vh;
        display: flex;
        align-items: center;
        justify-content: center;
        background: var(--surface-ground);
      }
      .content {
        text-align: center;
        padding: 2rem;
        .code {
          font-size: 8rem;
          font-weight: 900;
          color: var(--primary-color);
          opacity: 0.15;
          display: block;
          line-height: 1;
          margin-bottom: -1rem;
        }
        h1 {
          font-size: 2rem;
          margin: 0 0 0.75rem;
        }
        p {
          color: var(--text-color-secondary);
          margin: 0 0 2rem;
        }
      }
    `,
  ],
})
export class NotFoundComponent {}
