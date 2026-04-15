# Moody's Credit Ratings Analytics Application

Enterprise-grade Angular application for AI-powered credit ratings analysis.

## Architecture

Feature-based Clean Architecture with strict TypeScript, NgRx state management, and Web Worker offloading.

```
src/
├── app/
│   ├── core/
│   │   ├── models/          # Domain models, DTOs, View Models
│   │   ├── services/        # IssuerApiService, AuthService, DataWorkerService
│   │   ├── interceptors/    # JWT injection, global error handling
│   │   ├── guards/          # Auth guard, Role guard (RBAC)
│   │   └── resolvers/       # IssuerDetail pre-fetch resolver
│   ├── store/
│   │   └── issuers/         # NgRx: actions, reducer (EntityAdapter), effects, selectors
│   ├── features/
│   │   ├── dashboard/       # Issuer list with virtual scroll + Web Worker sort
│   │   ├── issuer-detail/   # Rating history, key drivers, AI insights
│   │   ├── feedback-form/   # 4-step wizard with sessionStorage persistence
│   │   ├── login/           # JWT authentication
│   │   └── not-found/       # 404 fallback
│   └── shared/
└── workers/
    └── data.worker.ts       # Off-thread sort & filter
```

## Key Design Decisions

| Concern          | Decision                              | Rationale                                                                |
| ---------------- | ------------------------------------- | ------------------------------------------------------------------------ |
| State            | NgRx EntityAdapter                    | O(1) entity lookup, normalized cache avoids duplication                  |
| HTTP             | `switchMap` on list/detail            | Cancels in-flight requests on rapid navigation                           |
| Submit           | `exhaustMap` on feedback              | Prevents double-submit without disabling the button early                |
| Sort/Filter      | Web Worker                            | Non-blocking UI on 10k+ rows; synchronous fallback if Worker unavailable |
| Auth             | JWT in localStorage + BehaviorSubject | SSR-safe; service expiry check on every `.isAuthenticated` call          |
| Form persistence | `sessionStorage`                      | Survives page refresh; cleared on submit success                         |
| Performance      | `OnPush` + virtual scroll             | Minimizes change detection on large tables                               |

## Tech Stack

- **Angular 21** — standalone components, `@if`/`@for` control flow, view transitions
- **TypeScript strict mode**
- **NgRx 19** — Store, Effects, Entity, StoreDevtools
- **PrimeNG 19** — p-table (virtualScroll), p-stepper, p-timeline, p-rating
- **@primeuix/themes Aura** — design token theming
- **Jest + jest-preset-angular** — unit tests

## Development

```bash
# Install
npm install

# Run dev server
npm start             # http://localhost:4200

# Run tests
npm test              # run once
npm run test:watch    # watch mode
npm run test:coverage # with IstanbulJS coverage

# Build
npm run build         # production build → dist/moody-ratings/browser/
```

**Demo credentials**

- `analyst` / `password` — analyst role
- `admin` / `admin` — admin role

## Docker

```bash
# Build
docker build -t moody-ratings .

# Run
docker run -p 8080:80 moody-ratings
# → http://localhost:8080
```

## API Contract

The mock service (`IssuerApiService`) simulates:

| Method | Path               | Description                                     |
| ------ | ------------------ | ----------------------------------------------- |
| `GET`  | `/api/issuers`     | List all issuers                                |
| `GET`  | `/api/issuers/:id` | Issuer detail with history, drivers, AI insight |
| `POST` | `/api/feedback`    | Submit analyst feedback                         |

All responses include an **800ms simulated delay** and **10% random failure rate** in development.

### Success Response — `GET /api/issuers`

```json
{
  "issuers": [
    {
      "id": "issuer-001",
      "name": "Apple Inc.",
      "industry": "Technology",
      "rating": "Aaa",
      "outlook": "Stable",
      "lastUpdated": "2024-11-15T10:00:00Z",
      "country": "United States"
    }
  ],
  "total": 10
}
```

### Validation Error Response — `POST /api/feedback`

```json
{
  "status": 400,
  "code": "VALIDATION_ERROR",
  "message": "Missing required fields",
  "details": {
    "issuerId": ["Issuer ID is required"],
    "analystEmail": ["Analyst email is required"]
  }
}
```

## Performance Strategy

- **Web Worker** (`data.worker.ts`) handles sort and filter operations off the main thread
- Fallback: synchronous main-thread processing if Worker is unavailable
- **Virtual scrolling** in p-table — renders only visible rows for 10k+ datasets
- **`OnPush` change detection** throughout — components only re-render on reference changes
- **Lazy-loaded routes** — each feature is a separate async import

## Security

- JWT interceptor attaches `Authorization: Bearer <token>` to all API requests
- Token expiry check on `AuthService.isAuthenticated`
- `authGuard` protects all application routes
- `roleGuard(roles)` factory for RBAC on admin-only routes
- Global error interceptor surfaced via `p-toast`
- Nginx security headers: `X-Content-Type-Options`, `X-Frame-Options`, `CSP`

## Accessibility

- All form inputs have associated `<label>` elements
- `aria-required`, `aria-label`, `aria-live`, `aria-current="step"` on step indicator
- Keyboard navigation: table rows respond to `Enter`/`Space`
- `role="alert"` on inline validation errors for screen reader announcements

To start a local development server, run:

```bash
ng serve
```

Once the server is running, open your browser and navigate to `http://localhost:4200/`. The application will automatically reload whenever you modify any of the source files.

## Code scaffolding

Angular CLI includes powerful code scaffolding tools. To generate a new component, run:

```bash
ng generate component component-name
```

For a complete list of available schematics (such as `components`, `directives`, or `pipes`), run:

```bash
ng generate --help
```

## Building

To build the project run:

```bash
ng build
```

This will compile your project and store the build artifacts in the `dist/` directory. By default, the production build optimizes your application for performance and speed.

## Running unit tests

To execute unit tests with the [Vitest](https://vitest.dev/) test runner, use the following command:

```bash
ng test
```

## Running end-to-end tests

For end-to-end (e2e) testing, run:

```bash
ng e2e
```

Angular CLI does not come with an end-to-end testing framework by default. You can choose one that suits your needs.

## Additional Resources

For more information on using the Angular CLI, including detailed command references, visit the [Angular CLI Overview and Command Reference](https://angular.dev/tools/cli) page.
