import { Component } from '@angular/core';
import { RoutesHeader } from './routes-header/routes-header';

@Component({
  selector: 'app-routes',
  imports: [RoutesHeader],
  templateUrl: './routes.html',
  styleUrl: './routes.scss',
})
export class Routes {}
