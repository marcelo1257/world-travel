import {
  Component,
  computed,
  ElementRef,
  HostListener,
  inject,
  signal,
  ViewChild,
} from '@angular/core';
import { RoutesCreateService } from '../routes-create.service';
import { RouteCity } from '../../../../shared/tools/interfaces/routes-create.interface';
import { City } from '../../../../shared/tools/interfaces/city.interface';

@Component({
  selector: 'app-routes-create-cities',
  imports: [],
  templateUrl: './routes-create-cities.html',
  styleUrl: './routes-create-cities.scss',
})
export class RoutesCreateCities {
  private routesCreateService = inject(RoutesCreateService);

  selectedCountries = this.routesCreateService.selectedCountries;
  availableCities = this.routesCreateService.availableCities;

  selectedCountryUUID = signal<string | null>(null);

  selectedCityUUID = signal<string | null>(null);

  searchTerm = signal<string | null>(null);
  cityDropdownOpen = signal<boolean>(false);

  routeNumberOfDays = this.routesCreateService.routeNumberOfDays;

  loadCountryCities(countryRouteUUID: string) {
    if (this.selectedCountryUUID() === countryRouteUUID) {
      this.selectedCountryUUID.set(null);
      return;
    }
    this.selectedCountryUUID.set(countryRouteUUID);

    const country = this.selectedCountries().find(
      (country) => country.countryRouteUUID === countryRouteUUID,
    );

    this.routesCreateService.loadCities(country?.id)?.subscribe({
      next: (cities) => {
        this.routesCreateService._availableCities.set(cities);
      },
      error: (error) => {
        console.log(error);
      },
    });
  }

  toggleCityDropdown() {
    this.cityDropdownOpen.set(!this.cityDropdownOpen());
  }

  @ViewChild('dropdownContainerCities')
  dropdownContainerCities!: ElementRef<HTMLElement>;

  @HostListener('document:click', ['$event'])
  onDocumentClick(event: MouseEvent) {
    if (!this.dropdownContainerCities) return;

    if (!this.dropdownContainerCities.nativeElement.contains(event.target as Node)) {
      this.cityDropdownOpen.set(false);
    }
  }

  addCity(countryUUID: string | null, city: City) {
    if (!countryUUID) return;

    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) => {
        if (country.countryRouteUUID !== countryUUID) {
          return country;
        }

        const cityToAdd: RouteCity = {
          ...city,
          cityRouteUUID: crypto.randomUUID(),
          countryRouteUUID: countryUUID,
          cityDescription: '',
          cityTips: '',
          cityOrder: country.cities.length + 1,
          travel: '',
          travelPrice: '',
          cityDays: [],
          activities: [],
        };

        return {
          ...country,
          cities: [...country.cities, cityToAdd],
        };
      }),
    );
  }

  selectedCountryCities = computed(() => {
    if (!this.selectedCountryUUID) return [];

    const country = this.selectedCountries().find(
      (country) => country.countryRouteUUID === this.selectedCountryUUID(),
    );

    return country?.cities ?? [];
  });

  deleteCity(countryUUID: string, cityUUID: string) {
    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) =>
        country.countryRouteUUID === countryUUID
          ? {
              ...country,
              cities: country.cities.filter((city) => city.cityRouteUUID !== cityUUID),
            }
          : country,
      ),
    );
  }

  updateOrder(countryUUID: string, index: number, value: number) {
    const country = this.selectedCountries().find(
      (country) => country.countryRouteUUID === countryUUID,
    );

    if (!country) return;

    const newCities = [...country.cities];

    const newIndex = index + value;

    if (newIndex < 0 || newIndex >= newCities.length) return;

    [newCities[index], newCities[newIndex]] = [newCities[newIndex], newCities[index]];

    this.routesCreateService.updateCitiesOrder(countryUUID, newCities);
  }

  toggleCityInfo(cityUUID: string) {
    if (this.selectedCityUUID() === cityUUID) {
      this.selectedCityUUID.set(null);
      return;
    }
    this.selectedCityUUID.set(cityUUID);
  }

  filteredCities = computed(() => {
    const search = this.searchTerm()?.trim().toLowerCase();

    if (!search) return this.availableCities();

    return this.availableCities().filter((countries) =>
      countries.name.toLowerCase().includes(search),
    );
  });

  countryNumberOfDays = computed(() => {
    if (!this.selectedCountryUUID()) return;

    const country = this.selectedCountries().find(
      (country) => country.countryRouteUUID === this.selectedCountryUUID(),
    );

    if (!country) return;

    return country?.countryDays;
  });

  toggleCityDays(cityUUID: string, day: number) {
    this.routesCreateService._selectedCountries.update((countries) =>
      countries.map((country) => ({
        ...country,
        cities: country.cities.map((city) =>
          city.cityRouteUUID === cityUUID
            ? {
                ...city,
                cityDays: city.cityDays.includes(day)
                  ? city.cityDays.filter((selectedDay) => selectedDay !== day)
                  : [...city.cityDays, day],
              }
            : city,
        ),
      })),
    );
  }

  isSelectedDay(cityUUID: string, day: number): boolean {
    const country = this.selectedCountries().find((country) =>
      country.cities.some((city) => city.cityRouteUUID === cityUUID),
    );

    const city = country?.cities.find((city) => city.cityRouteUUID === cityUUID);

    return city?.cityDays.includes(day) ?? false;
  }
}
