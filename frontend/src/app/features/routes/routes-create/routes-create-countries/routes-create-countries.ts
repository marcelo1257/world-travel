import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  input,
  OnInit,
  signal,
  ViewChild,
} from '@angular/core';
import { CountriesService } from '../../../countries/countries.service';
import { Country } from '../../../../shared/tools/interfaces/countries.interface';
import { RoutesCreateService } from '../routes-create.service';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';
import { thumbnailsContent } from '@primeuix/themes/aura-compat/galleria';
import { tap } from 'rxjs';

@Component({
  selector: 'app-routes-create-countries',
  imports: [ReactiveFormsModule],
  templateUrl: './routes-create-countries.html',
  styleUrl: './routes-create-countries.scss',
})
export class RoutesCreateCountries implements OnInit {
  private countriesService = inject(CountriesService);
  private routesCreateService = inject(RoutesCreateService);

  routeCountryInfo = input.required<FormGroup>();

  selectedCountries = this.routesCreateService.selectedCountries;

  routeNumberOfDays = this.routesCreateService.routeNumberOfDays;

  countries = signal<Country[]>([]);
  dropdownStatus = signal<boolean>(false);
  searchTerm = signal('');

  ngOnInit() {
    this.routesCreateService.updateRouteDays(
      Number(this.routesCreateService.routeMainInfo.controls.routeNumberDays.value),
    );

    this.countriesService.getCountries().subscribe({
      next: (countries) => {
        this.countries.set(countries);
      },

      error: (error) => {
        console.log('Error loading countries:', error);
      },
    });
  }

  updateDopdownStatus(value?: boolean) {
    if (!value) {
      this.dropdownStatus.set(!this.dropdownStatus());
    } else if (value) {
      this.dropdownStatus.set(true);
    } else {
      this.dropdownStatus.set(false);
    }
  }

  filteredCountries = computed(() => {
    const search = this.searchTerm().trim().toLowerCase();

    if (!search) {
      return this.countries();
    }

    return this.countries().filter((country) => country.name.toLowerCase().includes(search));
  });

  @ViewChild('dropdownContainerCountries')
  dropdownContainerCountries!: ElementRef<HTMLElement>;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.dropdownContainerCountries.nativeElement.contains(event.target as Node)) {
      this.dropdownStatus.set(false);
    }
  }

  countryAddRoute(country: Country) {
    this.routesCreateService._selectedCountries.update((countries) => [
      ...countries,
      {
        ...country,
        countryRouteUUID: crypto.randomUUID(),
        countryDescription: '',
        countryTips: '',
        countryOrder: countries.length + 1,
        countryDays: [],
        travel: '',
        travelPrice: '',
        cities: [],
      },
    ]);
  }

  moveCountry(index: number, value: number) {
    const newCountries = [...this.selectedCountries()];

    const newIndex = index + value;

    [newCountries[index], newCountries[newIndex]] = [newCountries[newIndex], newCountries[index]];

    this.routesCreateService.updateCountriesOrder();
    this.countryRouteUUID.set(null);
    this.countryInfoOpen.set(false);

    return this.routesCreateService._selectedCountries.set(newCountries);
  }

  countryInfoOpen = signal<boolean>(false);
  countryRouteUUID = signal<string | null>(null);

  toggleCountryInfo(countryRouteUUID: string) {
    if (this.countryRouteUUID() === countryRouteUUID && this.countryInfoOpen) {
      this.countryRouteUUID.set(null);
      this.countryInfoOpen.set(false);
      return;
    }

    const countryIndex = this.selectedCountries().findIndex(
      (country) => country.countryRouteUUID === countryRouteUUID,
    );

    const country = this.selectedCountries()[countryIndex];

    if (!country) return;

    this.routesCreateService.routeCountryInfo.patchValue({
      routeCountryDescription: country.countryDescription ?? '',
      routeCountryTips: country.countryTips ?? '',
      routeCountryTravel: country.travel ?? '',
      routeCountryTravelPrice: country.travelPrice ?? '',
    });

    this.countryRouteUUID.set(countryRouteUUID);
    this.countryInfoOpen.set(true);
  }

  saveCountryInfo(countryRouteUUID: string | null) {
    if (countryRouteUUID === null) {
      this.countryRouteUUID.set(null);
      this.countryInfoOpen.set(false);
      return;
    }

    const formValues = this.routesCreateService.routeCountryInfo.getRawValue();

    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) =>
        country.countryRouteUUID === countryRouteUUID
          ? {
              ...country,
              countryDescription: formValues.routeCountryDescription ?? '',
              countryTips: formValues.routeCountryTips ?? '',
              travel: formValues.routeCountryTravel ?? '',
              travelPrice: formValues.routeCountryTravelPrice ?? '',
            }
          : country,
      ),
    );
  }

  toggleCountryDays(countryRouteUUID: string, day: number) {
    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) =>
        country.countryRouteUUID === countryRouteUUID
          ? {
              ...country,
              countryDays: country.countryDays.includes(day)
                ? country.countryDays.filter((selectedDay) => selectedDay !== day)
                : [...country.countryDays, day].sort(),
            }
          : country,
      ),
    );
  }

  isSelectedDay(countryRouteUUID: string, day: number): boolean {
    const countryIndex = this.selectedCountries().findIndex(
      (country) => country.countryRouteUUID === countryRouteUUID,
    );
    return this.selectedCountries()[countryIndex].countryDays.includes(day);
  }

  deleteSelectedCountry(countryRouteUUID: string) {
    this.routesCreateService._selectedCountries.set(
      this.selectedCountries().filter((country) => country.countryRouteUUID !== countryRouteUUID),
    );

    this.routesCreateService.updateCountriesOrder();
    this.countryInfoOpen.set(false);
    this.countryRouteUUID.set(null);
  }
}
