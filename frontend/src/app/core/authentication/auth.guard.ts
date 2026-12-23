import { CanActivateFn, Router } from '@angular/router';
import { AuthenticationService } from './authentication.service';
import { inject } from '@angular/core';
import { map } from 'rxjs';

export const authGuard: CanActivateFn = () => {
  const authService = inject(AuthenticationService);
  const router = inject(Router);

  return authService.checkAuthentication().pipe(
    map((authenticated) => {
      if (authenticated) {
        return true;
      }
      return router.createUrlTree(['/']);
    }),
  );
};
