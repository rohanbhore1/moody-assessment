import { Routes } from '@angular/router';
import { authGuard } from './core/guards/auth.guard';
import { issuerDetailResolver } from './core/resolvers/issuer-detail.resolver';

export const routes: Routes = [
  {
    path: '',
    redirectTo: '/dashboard',
    pathMatch: 'full',
  },
  {
    path: 'login',
    loadComponent: () => import('./features/login/login.component').then((m) => m.LoginComponent),
  },
  {
    path: 'dashboard',
    loadComponent: () =>
      import('./features/dashboard/dashboard.component').then((m) => m.DashboardComponent),
    canActivate: [authGuard],
    title: "Dashboard — Moody's Ratings",
  },
  {
    path: 'issuer/:id',
    loadComponent: () =>
      import('./features/issuer-detail/issuer-detail.component').then(
        (m) => m.IssuerDetailComponent,
      ),
    canActivate: [authGuard],
    resolve: { detail: issuerDetailResolver },
    title: "Issuer Detail — Moody's Ratings",
  },
  {
    path: 'issuer/:id/feedback',
    loadComponent: () =>
      import('./features/feedback-form/feedback-form.component').then(
        (m) => m.FeedbackFormComponent,
      ),
    canActivate: [authGuard],
    title: "Submit Feedback — Moody's Ratings",
  },
  {
    path: '**',
    loadComponent: () =>
      import('./features/not-found/not-found.component').then((m) => m.NotFoundComponent),
    title: "Page Not Found — Moody's Ratings",
  },
];
