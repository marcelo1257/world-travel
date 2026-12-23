import { AuthenticationService } from './authentication.service';
import { inject } from '@angular/core';
import { catchError, throwError } from 'rxjs';

export const authInterceptor = (req: any, next: any) => {
  const authService = inject(AuthenticationService);

  return next(req).pipe(
    catchError((error) => {
      if (error.status === 401) {
        authService._isAuthenticated.set(false);
      }
      return throwError(() => error);
    }),
  );
};
