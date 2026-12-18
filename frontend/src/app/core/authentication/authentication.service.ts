import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { FormGroup } from '@angular/forms';
import { ConnectedOverlayScrollHandler } from 'primeng/dom';
import { of } from 'rxjs';

export interface RegisterResponseSuccess {
  code: string;
  message: string;
}

@Injectable({
  providedIn: 'root',
})
export class AuthenticationService {
  private http = inject(HttpClient);
  private AuthenticationURL = 'http://localhost:3000/auth'; //Post to Register || Get to check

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

    const response = this.http.post<RegisterResponseSuccess>(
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

    return this.http.post<RegisterResponseSuccess>(this.AuthenticationURL + '/login', params);
  }
}
