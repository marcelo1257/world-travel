import { Component, inject } from '@angular/core';
import { CountriesPageStateService } from '../../tools/page-state/page-state';

@Component({
  selector: 'app-footer',
  imports: [],
  templateUrl: './footer.html',
  styleUrl: './footer.scss',
})
export class Footer {
  private countriesPageState = inject(CountriesPageStateService);

  allVisibleCountries = this.countriesPageState.allVisibleCountries;
}
