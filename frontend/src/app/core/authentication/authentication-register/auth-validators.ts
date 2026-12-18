import { AsyncValidatorFn } from '@angular/forms';
import { firstValueFrom } from 'rxjs';
import { AuthenticationService } from '../authentication.service';

export function checkAvailability(
  authenticationService: AuthenticationService,
  field: 'username' | 'email',
): AsyncValidatorFn {
  return async (control) => {
    const response = await firstValueFrom(
      authenticationService.checkAvailability(field, control.value),
    );

    return response?.exists ? { unavailable: true } : null;
  };
}
