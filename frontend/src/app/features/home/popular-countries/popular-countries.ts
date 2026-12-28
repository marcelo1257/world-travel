import { Component, inject, OnInit, signal } from '@angular/core';
import { RouterLink } from '@angular/router';
import { Filters } from '../../../shared/tools/filters/filters';
import { CountriesService } from '../../countries/countries.service';
import { CountryCard } from '../../../shared/components/country-card/country-card';
import { Country } from '../../countries/countries.model';

@Component({
  selector: 'app-popular-countries',
  imports: [RouterLink, Filters, CountryCard],
  templateUrl: './popular-countries.html',
  styleUrl: './popular-countries.scss',
})
export class PopularCountries implements OnInit {
  private countriesService = inject(CountriesService);

  countries = signal<Country[]>([]);
  status = signal<'loading' | 'success' | 'error'>('loading');

  selectedRegion = signal<string | undefined>('All');

  defaultFilters = {
    limit: 10,
    mostPopular: true,
    region: this.selectedRegion(),
  };

  ngOnInit() {
    this.loadPopularCountries();
  }

  regionFiltered(region?: string) {
    this.selectedRegion.set(region);

    this.loadPopularCountries({
      ...this.defaultFilters,
      region: region === 'All' ? undefined : region,
    });
  }

  private loadPopularCountries(params = this.defaultFilters) {
    this.status.set('loading');

    this.countriesService.getCountries(params).subscribe({
      next: (countries) => {
        this.countries.set(countries);
        this.status.set('success');
      },
      error: (error) => {
        console.error('Error loading countries:', error);
        this.status.set('error');
      },
    });
  }
}
