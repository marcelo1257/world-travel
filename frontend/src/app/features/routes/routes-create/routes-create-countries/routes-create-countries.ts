import { Component, inject, OnInit } from '@angular/core';
import { CountriesService } from '../../../countries/countries.service';

@Component({
  selector: 'app-routes-create-countries',
  imports: [],
  templateUrl: './routes-create-countries.html',
  styleUrl: './routes-create-countries.scss',
})
export class RoutesCreateCountries implements OnInit {
  private countriesService = inject(CountriesService);

  ngOnInit() {
    console.log(this.countriesService.countries());
  }
}
