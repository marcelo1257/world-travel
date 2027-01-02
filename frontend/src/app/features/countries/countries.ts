import {
  Component,
  inject,
  OnInit,
  OnDestroy,
  signal,
  ViewChild,
  ElementRef,
  computed,
} from '@angular/core';

import { CountriesService } from './countries.service';
import { CountryCard } from '../../shared/components/country-card/country-card';
import { Filters } from '../../shared/tools/filters/filters';
import { CountryCardService } from '../../shared/components/country-card/country-card.service';
import { Country } from '../../shared/tools/interfaces/countries.interface';
import { CountriesPageStateService } from '../../shared/tools/page-state/page-state';

type LoadingStatus = 'loading' | 'success' | 'error';

@Component({
  selector: 'app-countries',
  imports: [CountryCard, Filters],
  templateUrl: './countries.html',
  styleUrl: './countries.scss',
})
export class Countries implements OnInit, OnDestroy {
  private countriesService = inject(CountriesService);
  private countryCardService = inject(CountryCardService);

  private countriesPageState = inject(CountriesPageStateService);

  countries = signal<Country[]>([]);
  status = signal<LoadingStatus>('loading');

  selectedRegion = signal<string | undefined>('All');

  private readonly pageSize = 12;

  visibleCount = signal(this.pageSize);

  visibleCountries = computed(() => this.countries().slice(0, this.visibleCount()));

  allVisibleCountries = computed(() => this.visibleCount() >= this.countries().length);

  private scrollObserver?: IntersectionObserver;

  ngOnInit() {
    this.countriesPageState.setAllVisibleCountries(false);
    this.loadCountries();

    if (this.countryCardService.backgroundList().size === 0) {
      this.countryCardService.loadBackgroundsNeeded();
    }
  }

  private loadCountries(params?: { region?: string; limit?: number; mostPopular: boolean }) {
    this.countriesPageState.setAllVisibleCountries(false);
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

  regionFiltered(region?: string) {
    this.countriesPageState.setAllVisibleCountries(false);
    this.selectedRegion.set(region ?? 'All');
    this.visibleCount.set(this.pageSize);

    this.loadCountries({
      region: region === 'All' ? undefined : region,
      mostPopular: false,
    });
  }

  @ViewChild('scrollTrigger')
  set scrollTrigger(element: ElementRef<HTMLElement> | undefined) {
    this.scrollObserver?.disconnect();

    if (!element) return;

    this.scrollObserver = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          this.loadMoreCountries();
        }
      },
      {
        root: null,
        rootMargin: '600px',
        threshold: 0,
      },
    );

    this.scrollObserver.observe(element.nativeElement);
  }

  loadMoreCountries() {
    if (this.allVisibleCountries()) return;

    this.visibleCount.update((count) => Math.min(count + this.pageSize, this.countries().length));

    this.countriesPageState.setAllVisibleCountries(this.visibleCount() >= this.countries().length);
  }

  ngOnDestroy() {
    this.countriesPageState.setAllVisibleCountries(false);
    this.scrollObserver?.disconnect();
  }
}
