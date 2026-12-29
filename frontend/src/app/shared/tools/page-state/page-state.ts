import { Injectable, signal } from '@angular/core';

@Injectable({
  providedIn: 'root',
})
export class CountriesPageStateService {
  private _allVisibleCountries = signal(false);

  allVisibleCountries = this._allVisibleCountries.asReadonly();

  setAllVisibleCountries(value: boolean) {
    this._allVisibleCountries.set(value);
  }
}
