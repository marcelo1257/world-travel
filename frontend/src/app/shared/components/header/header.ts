import { Component, inject } from '@angular/core';
import { Router, RouterLink, RouterLinkActive } from '@angular/router';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { MessageService } from 'primeng/api';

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

  authenticated = this.authenticationService.isAuthenticated;

  logout() {
    this.authenticationService.logoutService().subscribe({
      next: () => {
        this.authenticationService._isAuthenticated.set(false);
        this.router.navigate(['/']);
        this.messageService.add({
          severity: 'success',
          summary: 'LOGOUT',
          detail: `Logout sucessful!`,
          life: 3000,
        });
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
}
