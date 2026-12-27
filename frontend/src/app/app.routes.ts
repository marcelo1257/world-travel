import { Routes } from '@angular/router';
import { authGuard } from './core/authentication/auth.guard';

export const routes: Routes = [
  {
    path: '',
    loadComponent: () => import('./features/home/home').then((m) => m.Home),
  },
  {
    path: 'countries',
    loadComponent: () => import('./features/countries/countries').then((m) => m.Countries),
  },
  {
    path: 'routes',
    loadComponent: () => import('./features/routes/routes').then((m) => m.Routes),
  },
  {
    path: 'routes/create',
    canActivate: [authGuard],
    loadComponent: () =>
      import('./features/routes/routes-create/routes-create').then((m) => m.RoutesCreate),
  },
  {
    path: 'activities',
    loadComponent: () => import('./features/activities/activities').then((m) => m.Activities),
  },
  {
    path: 'profile',
    canActivate: [authGuard],
    loadComponent: () => import('./features/profile/profile').then((m) => m.Profile),
  },
  {
    path: '**',
    redirectTo: '',
  },
];
