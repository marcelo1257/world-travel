import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';
import { inject } from '@angular/core';
import { MessageService } from 'primeng/api';
import { toObservable } from '@angular/core/rxjs-interop';
import { filter, map, take } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);
  const messageService = inject(MessageService);

  return toObservable(authService.isAuthenticatedRefresh).pipe(
    filter((checked) => checked),
    take(1),
    map(() => {
      if (authService.isAuthenticated() === false) {
        messageService.add({
          severity: 'error',
          summary: 'ERROR',
          detail: `User is not loged in`,
          life: 3000,
        });
        return router.createUrlTree(['/']);
      }
      return true;
    }),
  );
};
