import { Component, inject, signal } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { MessageService } from 'primeng/api';
import { UserInfoService } from '../../../core/user-info/user-info.service';
import { takeUntilDestroyed, toObservable } from '@angular/core/rxjs-interop';
import { distinctUntilChanged, of, switchMap } from 'rxjs';

@Component({
  selector: 'app-header',
  imports: [RouterLink, RouterLinkActive],
  templateUrl: './header.html',
  styleUrl: './header.scss',
})
export class Header {
  private authenticationService = inject(AuthenticationService);
  private messageService = inject(MessageService);
  private router = inject(Router);
  private usersService = inject(UserInfoService);

  authenticated = this.authenticationService.isAuthenticated;
  userInfo = this.usersService.userInfo;

  logout() {
    this.authenticationService.logoutService().subscribe({
      next: () => {
        this.messageService.add({
          severity: 'success',
          summary: 'LOGOUT',
          detail: `Logout sucessful!`,
          life: 3000,
        });
        this.showProfileMenu.set(false);
        this.authenticationService._isAuthenticated.set(false);
        this.router.navigate(['/']);
      },
      error: (error) => {
        console.log('Logout error: ', error);
      },
    });
  }

  showAuthenticationPanel(type: 'login' | 'register') {
    this.authenticationService._showAuthentication.set(true);
    this.authenticationService._authenticationType.set(type);
  }

  showProfileMenu = signal(false);

  toggleProfileMenu() {
    this.showProfileMenu.update((value) => !value);
  }
}
