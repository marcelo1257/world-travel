import { HttpClient } from '@angular/common/http';
import { inject, Injectable, signal } from '@angular/core';
import { UsersInfo } from '../../shared/tools/interfaces/users.interface';
import { backendResponse } from '../../shared/tools/interfaces/response-interface';
import { tap } from 'rxjs';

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

  patchUserBioUpdate(text: string | null | undefined) {
    const params = {
      bio: text ? text : '',
    };
    const result = this.http.patch<backendResponse>(this.usersInfoUrl + '/bioupdate', params, {
      withCredentials: true,
    });
    return result;
  }
}
