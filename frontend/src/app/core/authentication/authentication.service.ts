import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { Router } from '@angular/router';
import { catchError, map, of, tap } from 'rxjs';

export interface authenticationResponseSuccess {
  code: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private http = inject(HttpClient);
  private AuthenticationURL = 'http://localhost:3000/auth'; //Post to Register || Get to check
  private router = inject(Router);

  _showAuthentication = signal<boolean>(false);
  showAuthentication = this._showAuthentication.asReadonly();

  _authenticationType = signal('');
  authenticationType = this._authenticationType.asReadonly();

  registerUser(form: FormGroup) {
    const params = {
      username: form.controls['username'].value,
      password: form.controls['password'].value,
      email: form.controls['email'].value,
    };

    const response = this.http.post<authenticationResponseSuccess>(
      this.AuthenticationURL + '/register',
      params,
    );
    return response;
  }

  checkAvailability(field: 'username' | 'email', value: string) {
    if (!field || !value) {
      return of(null);
    }

    let httpParams = new HttpParams();

    httpParams = httpParams.set(field, value);

    return this.http.get<{ exists: boolean }>(this.AuthenticationURL + '/checkavailability', {
      params: httpParams,
    });
  }

  authLogin(form: FormGroup) {
    const params = {
      username: form.controls['username'].value,
      password: form.controls['password'].value,
    };

    return this.http.post<authenticationResponseSuccess>(
      this.AuthenticationURL + '/login',
      params,
      {
        withCredentials: true,
      },
    );
  }

  _isAuthenticated = signal(false);
  isAuthenticated = this._isAuthenticated.asReadonly();

  _isAuthenticatedRefresh = signal(false);
  isAuthenticatedRefresh = this._isAuthenticatedRefresh.asReadonly();

  checkAuthentication() {
    return this.http
      .get(this.AuthenticationURL + '/me', {
        withCredentials: true,
      })
      .pipe(
        map(() => {
          this._isAuthenticated.set(true);
          return true;
        }),
        catchError((error) => {
          this._isAuthenticated.set(false);
          return of(false);
        }),
        tap(() => {
          this._isAuthenticatedRefresh.set(true);
        }),
      );
  }

  logoutService() {
    return this.http.delete(this.AuthenticationURL + '/logout', { withCredentials: true });
  }
}
