import { inject, Injectable } from '@angular/core';
import { HttpClient, HttpParams } from '@angular/common/http';
import { Observable } from 'rxjs';
import { Country } from './countries.model';

export interface CountriesQueryParams {
  region?: string;
  limit?: number;
  mostPopular: boolean;
}

@Injectable({
  providedIn: 'root',
})
export class CountriesService {
  private http = inject(HttpClient);

  private countriesURL = 'http://localhost:3000/api/countries';

  getCountries(params?: CountriesQueryParams): Observable<Country[]> {
    let httpParams = new HttpParams();

    if (params?.region) {
      httpParams = httpParams.set('region', params.region);
    }

    if (params?.limit !== undefined) {
      httpParams = httpParams.set('limit', params.limit);
    }

    if (params?.mostPopular) {
      httpParams = httpParams.set('mostPopular', true);
    }

    return this.http.get<Country[]>(this.countriesURL, {
      params: httpParams,
    });
  }
}
