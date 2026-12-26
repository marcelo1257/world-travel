import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { UsersInfo } from './users.interface';
import { Observable, tap } from 'rxjs';

@Injectable({
  providedIn: 'root',
})
export class UserInfoService {
  private http = inject(HttpClient);
  private usersInfoUrl = 'http://localhost:3000/users';

  private _userInfo = signal<UsersInfo | null>(null);
  userInfo = this._userInfo.asReadonly();

  getUserInfo() {
    return this.http
      .get<UsersInfo>(this.usersInfoUrl + '/info', {
        withCredentials: true,
      })
      .pipe(
        tap((user) => {
          this._userInfo.set(user);
        }),
      );
  }
}
