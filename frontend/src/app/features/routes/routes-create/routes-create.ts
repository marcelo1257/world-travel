import { Component, inject, OnDestroy } from '@angular/core';
import { RoutesCreateMain } from './routes-create-main/routes-create-main';
import { RoutesCreateCountries } from './routes-create-countries/routes-create-countries';
import { RoutesCreateCities } from './routes-create-cities/routes-create-cities';
import { RoutesCreateActivities } from './routes-create-activities/routes-create-activities';
import { RoutesCreateService } from './routes-create.service';
import { RoutesCreateSaving } from './routes-create-saving/routes-create-saving';

@Component({
  selector: 'app-routes-create',
  imports: [
    RoutesCreateMain,
    RoutesCreateCountries,
    RoutesCreateCities,
    RoutesCreateActivities,
    RoutesCreateSaving,
  ],
  templateUrl: './routes-create.html',
  styleUrl: './routes-create.scss',
})
export class RoutesCreate implements OnDestroy {
  private routesCreateService = inject(RoutesCreateService);
  routeMainInfo = this.routesCreateService.routeMainInfo;
  routeCountryInfo = this.routesCreateService.routeCountryInfo;

  step = this.routesCreateService.step;

  nextStep() {
    if (this.routesCreateService.step() + 1 > 5) {
      return;
    }

    this.routesCreateService._step.set(this.routesCreateService.step() + 1);
  }

  previousStep() {
    if (this.routesCreateService.step() - 1 < 1) {
      return;
    }
    this.routesCreateService._step.set(this.routesCreateService.step() - 1);
  }

  saveRoute() {
    console.log('Saving Route');
  }

  ngOnDestroy() {
    this.routesCreateService.routeMainInfo.reset();
  }
}
