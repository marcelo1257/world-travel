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
import { Country } from '../../../countries/countries.model';
import { RoutesCreateService } from '../routes-create.service';
import { FormGroup, ReactiveFormsModule } from '@angular/forms';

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

  countries = signal<Country[]>([]);
  dropdownStatus = signal<boolean>(false);
  searchTerm = signal('');

  ngOnInit() {
    this.countriesService.getCountries().subscribe({
      next: (countries) => {
        this.countries.set(countries);
      },
      error: (error) => {
        console.log('Error loading countries:', error);
      },
    });
  }

  routeNumberOfDays = Array.from(
    { length: Number(this.routesCreateService.routeMainInfo.value.routeNumberDays!) },
    (_, index) => index + 1,
  );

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

  @ViewChild('dropdownContainer')
  dropdownContainer!: ElementRef<HTMLElement>;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    const clickedInside = this.dropdownContainer.nativeElement.contains(event.target as Node);

    if (!clickedInside) {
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
        countryOrder: countries.length - 1,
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

    this.countryRouteUUID.set(null);
    this.countryInfoOpen.set(false);

    return this.routesCreateService._selectedCountries.set(newCountries);
  }

  countryInfoOpen = signal<boolean>(false);
  countryRouteUUID = signal<string | null>(null);

  toggleCountryInfo(UUID: string) {
    if (this.countryRouteUUID() === UUID && this.countryInfoOpen) {
      this.countryRouteUUID.set(null);
      this.countryInfoOpen.set(false);
      return;
    }

    const countryIndex = this.selectedCountries().findIndex(
      (country) => country.countryRouteUUID === UUID,
    );

    const country = this.selectedCountries()[countryIndex];

    if (!country) return;

    this.routesCreateService.routeCountryInfo.patchValue({
      routeCountryDescription: country.countryDescription ?? '',
      routeCountryTips: country.countryTips ?? '',
      routeCountryTravel: country.travel ?? '',
      routeCountryTravelPrice: country.travelPrice ?? '',
    });

    this.countryRouteUUID.set(UUID);
    this.countryInfoOpen.set(true);
  }

  saveCountryInfo(UUID: string | null) {
    if (UUID === null) {
      this.countryRouteUUID.set(null);
      this.countryInfoOpen.set(false);
      return;
    }

    const formValues = this.routesCreateService.routeCountryInfo.getRawValue();

    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) =>
        country.countryRouteUUID === UUID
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
                : [...country.countryDays, day],
            }
          : country,
      ),
    );
  }

  isSelectedDay(UUID: string, day: number): boolean {
    const countryIndex = this.selectedCountries().findIndex(
      (country) => country.countryRouteUUID === UUID,
    );
    return this.selectedCountries()[countryIndex].countryDays.includes(day);
  }

  deleteSelectedCountry(UUID: string) {
    this.routesCreateService._selectedCountries.set(
      this.selectedCountries().filter((country) => country.countryRouteUUID !== UUID),
    );
    this.countryInfoOpen.set(false);
    this.countryRouteUUID.set(null);
  }
}
