import { Component, inject, OnInit, signal } from '@angular/core';
import { NavigationEnd, Router, RouterOutlet } from '@angular/router';
import { Header } from './shared/components/header/header';
import { Footer } from './shared/components/footer/footer';
import { Authentication } from './core/authentication/authentication';
import { AuthenticationService } from './core/authentication/authentication.service';
import { ToastModule } from 'primeng/toast';
import { filter, switchMap } from 'rxjs';
import { takeUntilDestroyed } from '@angular/core/rxjs-interop';

@Component({
  selector: 'app-root',
  imports: [RouterOutlet, Header, Footer, Authentication, ToastModule],
  templateUrl: './app.html',
  styleUrl: './app.scss',
})
export class App implements OnInit {
  protected readonly title = signal('World Travel');

  backgroundNumber = Math.floor(Math.random() * 6) + 1;

  private authenticationService = inject(AuthenticationService);
  showAuthentication = this.authenticationService.showAuthentication;

  private router = inject(Router);

  ngOnInit() {
    this.authenticationService.checkAuthentication().subscribe();
  }

  closeAuthentication() {
    this.authenticationService._showAuthentication.set(false);
  }

  constructor() {
    this.router.events
      .pipe(
        filter((event) => event instanceof NavigationEnd),
        filter(() => this.authenticationService.isAuthenticated()),
        switchMap(() => this.authenticationService.checkAuthentication()),
        takeUntilDestroyed(),
      )
      .subscribe();
  }
}
