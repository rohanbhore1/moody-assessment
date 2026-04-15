import {
  HttpInterceptorFn,
  HttpRequest,
  HttpHandlerFn,
  HttpErrorResponse,
} from '@angular/common/http';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';
import { MessageService } from 'primeng/api';

export const errorInterceptor: HttpInterceptorFn = (
  req: HttpRequest<unknown>,
  next: HttpHandlerFn,
) => {
  const toast = inject(MessageService);

  return next(req).pipe(
    catchError((err: HttpErrorResponse | { status: number; code: string; message: string }) => {
      const status = 'status' in err ? err.status : 500;
      const message = 'message' in err ? err.message : 'An unexpected error occurred';

      if (status !== 401) {
        toast.add({
          severity: 'error',
          summary: `Error ${status}`,
          detail: message,
          life: 5000,
        });
      }
      return throwError(() => err);
    }),
  );
};
