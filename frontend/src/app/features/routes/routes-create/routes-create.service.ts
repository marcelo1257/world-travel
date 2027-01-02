import { computed, inject, Injectable, signal } from '@angular/core';
import { FormControl, FormGroup, Validators } from '@angular/forms';
import {
  RouteCity,
  RouteCountry,
  RouteCreate,
} from '../../../shared/tools/interfaces/routes-create.interface';
import { HttpClient, HttpParams } from '@angular/common/http';
import { City } from '../../../shared/tools/interfaces/city.interface';
import { of } from 'rxjs';
import { createInjectableType } from '@angular/compiler';
import { toSignal } from '@angular/core/rxjs-interop';

@Injectable({
  providedIn: 'root',
})
export class RoutesCreateService {
  private http = inject(HttpClient);

  _step = signal<number>(1);
  step = this._step.asReadonly();

  _selectedCountries = signal<RouteCountry[]>([]);
  selectedCountries = this._selectedCountries.asReadonly();

  _availableCities = signal<City[]>([]);
  availableCities = this._availableCities.asReadonly();

  _selectedCities = signal<RouteCity[]>([]);
  selectedCities = this._selectedCities.asReadonly();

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

  routeNumberDays = toSignal(this.routeMainInfo.controls.routeNumberDays.valueChanges, {
    initialValue: this.routeMainInfo.controls.routeNumberDays.value,
  });

  routeNumberOfDays = computed(() => {
    return Array.from({ length: Number(this.routeNumberDays()) ?? 0 }, (_, index) => index + 1);
  });

  updateRouteDays(totalDays: number) {
    this._selectedCountries.update((countries) =>
      countries.map((country) => ({
        ...country,

        countryDays: country.countryDays.filter((day) => day <= totalDays),

        cities: country.cities.map((city) => ({
          ...city,

          cityDays: city.cityDays.filter((day) => day <= totalDays),
        })),
      })),
    );
  }

  updateCountriesOrder() {
    this._selectedCountries.update((countries) =>
      countries.map((country, index) => ({
        ...country,
        countryOrder: index + 1,
      })),
    );
  }

  updateCitiesOrder(countryUUID: string, cities: RouteCity[]) {
    if (!countryUUID) return;

    this._selectedCountries.update((countries) =>
      countries.map((country) =>
        country.countryRouteUUID === countryUUID
          ? {
              ...country,
              cities: cities.map((city, index) => ({
                ...city,
                cityOrder: index + 1,
              })),
            }
          : country,
      ),
    );
  }

  loadCities(countryID: number | undefined) {
    if (countryID === undefined) {
      return of([]);
    }

    const URL = 'http://localhost:3000/cities';

    let httpParams = new HttpParams();

    httpParams = httpParams.set('countryID', countryID);

    return this.http.get<City[]>(URL + '/available', { params: httpParams, withCredentials: true });
  }
}
