import { Component, inject, signal } from '@angular/core';
import { FormControl, FormGroup, ReactiveFormsModule, Validators } from '@angular/forms';
import { AuthenticationService } from '../authentication.service';
import { MessageService } from 'primeng/api';
import { checkAvailability } from './auth-validators';

@Component({
  selector: 'app-authentication-register',
  imports: [ReactiveFormsModule],
  templateUrl: './authentication-register.html',
  styleUrl: './authentication-register.scss',
})
export class AuthenticationRegister {
  private authenticationService = inject(AuthenticationService);
  private messageService = inject(MessageService);

  registerForm = new FormGroup({
    username: new FormControl('', {
      validators: [Validators.required, Validators.minLength(6)],
      asyncValidators: [checkAvailability(this.authenticationService, 'username')],
      updateOn: 'blur',
    }),
    password: new FormControl('', [
      Validators.required,
      Validators.pattern(/^(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/),
      Validators.minLength(6),
    ]),
    confirmPassword: new FormControl('', [Validators.required]),
    email: new FormControl('', {
      validators: [Validators.required, Validators.email],
      asyncValidators: [checkAvailability(this.authenticationService, 'email')],
      updateOn: 'blur',
    }),
  });

  onSubmit() {
    if (this.registerForm.invalid) {
      this.registerForm.markAllAsTouched();
      return;
    }
    this.authenticationService.registerUser(this.registerForm).subscribe({
      next: (response) => {
        this.messageService.add({
          severity: 'success',
          summary: 'REGISTER',
          detail: `Register sucessful, ${this.registerForm.value.username}!`,
          life: 3000,
        });
        this.authenticationService.authLogin(this.registerForm).subscribe({
          next: (response) => {
            this.messageService.add({
              severity: 'success',
              summary: 'LOGIN',
              detail: `Wellcome to World Travel, ${this.registerForm.value.username}!`,
              life: 3000,
            });
            this.registerForm.reset();
            this.authenticationService._showAuthentication.set(false);
            this.authenticationService._isAuthenticated.set(true);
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

  showAuthenticationPanel(type: 'login') {
    this.authenticationService._showAuthentication.set(true);
    this.authenticationService._authenticationType.set(type);
  }
}
