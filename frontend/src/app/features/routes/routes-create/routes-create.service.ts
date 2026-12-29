import { Injectable, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import { RouteCountry, RouteCreate } from './routes-create-saving/routes-create.interface';

@Injectable({
  providedIn: 'root',
})
export class RoutesCreateService {
  _step = signal<number>(1);
  step = this._step.asReadonly();

  _selectedCountries = signal<RouteCountry[]>([]);
  selectedCountries = this._selectedCountries.asReadonly();

  routeMainInfo = new FormGroup({
    routeTitle: new FormControl('', [Validators.required, Validators.maxLength(50)]),
    routeDescription: new FormControl('', [Validators.maxLength(250)]),
    routeNumberDays: new FormControl('', [Validators.required]),
  });

  routeCountryInfo = new FormGroup({
    routeCountryDescription: new FormControl('', [Validators.maxLength(250)]),
    routeCountryTips: new FormControl('', [Validators.maxLength(250)]),
    routeCountryTravel: new FormControl('', [Validators.maxLength(250)]),
    routeCountryTravelPrice: new FormControl(''),
  });

  getNewRoute(): RouteCreate {
    return {
      route: {
        routeName: this.routeMainInfo.controls.routeTitle.value ?? '',
        routeDescription: this.routeMainInfo.controls.routeDescription.value ?? '',
        routeDays: Number(this.routeMainInfo.controls.routeNumberDays.value),
      },
      countries: this.selectedCountries(),
    };
  }
}
