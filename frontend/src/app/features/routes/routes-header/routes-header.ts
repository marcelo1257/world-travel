import { Component, inject } from '@angular/core';
import { AuthenticationService } from '../../../core/authentication/authentication.service';
import { FormsModule } from '@angular/forms';
import { RouterLink } from '@angular/router';

@Component({
  selector: 'app-routes-header',
  imports: [FormsModule, RouterLink],
  templateUrl: './routes-header.html',
  styleUrl: './routes-header.scss',
})
export class RoutesHeader {
  private authService = inject(AuthenticationService);

  isAuthenticated = this.authService.isAuthenticated;

  searchTerm = '';

  searchRoutes() {
    console.log('Search Start');
  }
}
