import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { MessageService } from 'primeng/api';
import { UserInfoService } from '../../user-info/user-info.service';

@Component({
  selector: 'app-authentication-login',
  imports: [ReactiveFormsModule],
  templateUrl: './authentication-login.html',
  styleUrl: './authentication-login.scss',
})
export class AuthenticationLogin {
  private authenticationService = inject(AuthenticationService);
  private messageService = inject(MessageService);
  private usersService = inject(UserInfoService);

  loginForm = new FormGroup({
    username: new FormControl('', [Validators.required, Validators.minLength(6)]),
    password: new FormControl('', [
      Validators.required,
      Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
      Validators.minLength(6),
    ]),
  });

  onSubmit() {
    this.authenticationService.authLogin(this.loginForm).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'LOGIN',
          detail: `Wellcome to World Travel, ${this.loginForm.value.username}!`,
          life: 3000,
        });
        this.loginForm.reset();
        this.authenticationService._showAuthentication.set(false);
        this.authenticationService._isAuthenticated.set(true);
        this.usersService.getUserInfo().subscribe();
      },
      error: (error) => {
        this.messageService.add({
          severity: 'error',
          summary: 'Error',
          detail: error.error.message,
          life: 3000,
        });
      },
    });
  }

  showAuthenticationPanel(type: 'register') {
    this.authenticationService._showAuthentication.set(true);
    this.authenticationService._authenticationType.set(type);
  }

  forgetPassword() {}
}
